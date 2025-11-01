# Implementation Plans Directory

This directory contains workflow execution plans and notes for the agentic workflow system.

## Purpose

- **Track workflow progress** across sessions
- **Enable resumption** of interrupted workflows
- **Provide audit trail** of all actions taken
- **Support parallel workflows** without conflicts

## File Naming Convention

Each workflow execution generates two files:

```
{timestamp}-implementation-plan.md       # Task tracking with checkboxes
{timestamp}-implementation-notes.md      # Detailed execution notes
```

**Timestamp Format**: `YYYYMMDD-HHmmss` (e.g., `20251101-143022`)

## Implementation Plan Structure

Each plan contains:
- Workflow metadata (name, timestamp, status)
- High-level tasks (major milestones)
- Detailed tasks (specific actions)
- Task statuses: `[ ]` pending, `[⏳]` in progress, `[X]` complete, `[!]` failed
- Completion summaries (1-3 sentences per task)
- Progress summary (total, completed, remaining, percentage)

## Implementation Notes Structure

Each notes file contains:
- Chronological log of task completions
- Timestamps for each action
- Detailed summaries of what was done
- Error messages and failures
- Human approval events

## Usage Examples

### Start New Workflow
```
USER: "Create a Todo Service"

AGENT: Generates Plan ID 20251101-143022
Creates:
- implementation-plans/20251101-143022-implementation-plan.md
- implementation-plans/20251101-143022-implementation-notes.md
```

### Resume Existing Workflow
```
USER: "Resume workflow 20251101-143022"

AGENT: Loads plan, identifies incomplete tasks, resumes execution
```

### List Available Plans
```bash
ls -lt implementation-plans/*.md | grep plan
```

### Check Workflow Progress
```bash
cat implementation-plans/20251101-143022-implementation-plan.md | grep "Progress:"
```

## Best Practices

1. **Never delete plan files** - they provide audit trail
2. **Always use plan IDs** when discussing specific workflows
3. **Review notes file** for detailed context
4. **Check progress summary** before resuming
5. **Archive completed plans** periodically (move to archive/ subdirectory)

## File Retention

- **Active plans** (Status: In Progress): Keep in this directory
- **Completed plans** (Status: Completed): Can archive after 30 days
- **Failed plans** (Status: Failed): Review and keep for debugging

## Example Plan ID

A typical plan ID: `20251101-143022`
- `20251101`: November 1, 2025
- `143022`: 14:30:22 (2:30:22 PM)

