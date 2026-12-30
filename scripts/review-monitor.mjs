import { execFileSync } from 'node:child_process'
import { appendFileSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const shaPattern = /^[a-f0-9]{40}$/
const git = (...args) => execFileSync('git', args, {encoding:'utf8'}).trim()

export function protectedPaths(codeowners, files) {
  const rules = codeowners.split('\n').map(line => line.trim())
    .filter(line => line && !line.startsWith('#')).map(line => line.split(/\s+/)[0])
  if (!rules.length) throw new Error('CODEOWNERS is empty')
  const patterns = rules.map(rule => {
    if (!/^\/[\w./-]+(?:\*[\w.-]+)?$/.test(rule)) {
      throw new Error('Unsupported CODEOWNERS pattern. Update the monitor and its tests.')
    }
    const escaped = rule.slice(1).replace(/\./g, '\\.').replace('*', '[^/]*')
    return new RegExp('^' + escaped + (rule.endsWith('/') ? '' : '$'))
  })
  return files.some(file => patterns.some(pattern => pattern.test(file)))
}

export function recordsApproval(comments, recorder, sha, mergedAt) {
  return Boolean(recorder) && shaPattern.test(sha) && comments.some(comment =>
    comment.user?.type === 'Bot' &&
    comment.user.login === recorder &&
    comment.created_at === comment.updated_at &&
    Date.parse(comment.created_at) <= Date.parse(mergedAt) &&
    comment.body?.split(/\r?\n/, 1)[0] === 'Folio owner approval for ' + sha
  )
}

async function monitor() {
  const repository = process.env.GITHUB_REPOSITORY
  const head = process.env.GITHUB_SHA
  const recorder = process.env.FOLIO_APPROVAL_RECORDER
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'))
  if (!/^[-.\w]+\/[-.\w]+$/.test(repository) || !shaPattern.test(head)) throw new Error('Invalid workflow context')
  function api(path, paginate=false) {
    const args = ['api', path]
    if (paginate) args.push('--paginate', '--slurp')
    const response = JSON.parse(execFileSync('gh', args, {encoding:'utf8'}))
    return paginate ? response.flat() : response
  }
  const repo = 'repos/' + repository
  const range = ['rev-list', '--first-parent']
  if (process.env.GITHUB_EVENT_NAME === 'push') {
    if (!shaPattern.test(event.before)) throw new Error('Invalid previous commit')
    git('merge-base', '--is-ancestor', event.before, head)
    range.push(event.before + '..' + head)
  } else {
    // Overlap by one day to tolerate normal scheduler delays.
    range.push('--since=8 days ago', head)
  }
  const shas = git(...range).split('\n').filter(Boolean)
  const findings = []
  let protectedCount = 0
  for (const sha of shas) {
    const prs = api(repo + '/commits/' + sha + '/pulls?per_page=100', true)
    const pr = prs.find(p => p.merge_commit_sha === sha && p.merged_at && p.base.ref === 'main')
    if (!pr) {
      findings.push('No merged PR for ' + sha)
      continue
    }
    // Read the base policy as well, so a change cannot remove a path from
    // CODEOWNERS and thereby hide that same change from the monitor.
    const policies = []
    for (const tree of [sha + '^1', sha]) {
      if (git('ls-tree', tree, '--', '.github/CODEOWNERS')) {
        policies.push(git('show', tree + ':.github/CODEOWNERS'))
      }
    }
    if (!policies.length) {
      findings.push('No path policy available for PR #' + pr.number)
      continue
    }
    const changed = execFileSync('git', ['diff', '--name-only', '--no-renames', '-z', sha + '^1', sha], {encoding:'utf8'})
      .split('\0').filter(Boolean)
    if (!policies.some(policy => protectedPaths(policy, changed))) continue
    protectedCount++
    const comments = api(repo + '/issues/' + pr.number + '/comments?per_page=100', true)
    const mergedHead = git('rev-parse', sha + '^2')
    if (pr.user.login === recorder || !recordsApproval(comments, recorder, mergedHead, pr.merged_at)) {
      findings.push('No verified approval receipt for high-risk PR #' + pr.number)
    }
  }

  if (process.env.GITHUB_EVENT_NAME === 'schedule') {
    const rules = api(repo + '/rules/branches/main')
    const active = new Set(rules.map(rule => rule.type))
    for (const type of ['deletion', 'non_fast_forward', 'pull_request', 'required_status_checks']) {
      if (!active.has(type)) findings.push('Missing active rule ' + type)
    }
    const required = rules.filter(rule => rule.type === 'required_status_checks')
      .flatMap(rule => rule.parameters.required_status_checks)
    const contexts = required.map(check => check.context)
    if (!rules.some(rule => rule.type === 'pull_request' && rule.parameters.required_review_thread_resolution)) {
      findings.push('No requirement to resolve review conversations')
    }
    for (const check of ['check', 'browser']) {
      if (!contexts.includes(check)) findings.push('Missing required check ' + check)
    }
    const expected = process.env.FOLIO_INDEPENDENT_CHECK
    const app = Number(process.env.FOLIO_REVIEW_APP_ID)
    if (!expected || !app || app === 15368 || !required.some(check => check.context === expected && check.integration_id === app)) {
      findings.push('No required independent review from the configured review app')
    }
    for (const id of new Set(rules.map(rule => rule.ruleset_id))) {
      const rule = api(repo + '/rulesets/' + id)
      if (!Array.isArray(rule.bypass_actors)) findings.push('Cannot verify bypass actors for ruleset ' + id)
      else if (rule.bypass_actors.length) findings.push('Bypass actors present on ruleset ' + id)
    }
    const latest = api(repo + '/releases/latest')
    const tag = latest.tag_name
    if (!/^v\d+\.\d+\.\d+$/.test(tag) || !latest.assets.some(asset => /^sha256:[a-f0-9]{64}$/.test(asset.digest))) {
      findings.push('Latest release is missing a version tag or an asset digest')
    } else {
      try {
        git('merge-base', '--is-ancestor', 'refs/tags/' + tag, head)
      } catch {
        findings.push('Latest release tag is outside main history')
      }
    }
  }
  const summary = '# Folio control review\n\n' +
    'Main commits inspected: ' + shas.length + '\n\n' +
    'High-risk PRs inspected: ' + protectedCount + '\n\n' +
    (findings.length ? findings.map(finding => '- ' + finding).join('\n') : 'No findings in this run.') + '\n'
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary)
  process.stdout.write(summary)
  if (findings.length) process.exitCode = 1
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await monitor()
