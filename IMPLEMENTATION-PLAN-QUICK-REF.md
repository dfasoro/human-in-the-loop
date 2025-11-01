# Implementation Plan - Quick Reference Card

## 🚀 Basic Commands

### Start New Workflow
```
"Create a [Entity] Service"
```
→ Agent generates Plan ID: `YYYYMMDD-HHmmss`

### Resume Workflow
```
"Resume workflow [planId]"
```
→ Agent loads plan and continues from last incomplete task

### Check Progress
```bash
cat implementation-plans/[planId]-implementation-plan.md | grep "Progress:"
```

### List All Plans
```bash
ls -lt implementation-plans/*.md | grep plan
```

---

## 📋 Plan ID Format

**Format**: `YYYYMMDD-HHmmss`

**Example**: `20251101-143022`
- Date: November 1, 2025
- Time: 14:30:22 (2:30:22 PM)

---

## ✅ Task Status Symbols

| Symbol | Status | Meaning |
|--------|--------|---------|
| `[ ]` | Pending | Not started |
| `[⏳]` | In Progress | Currently executing |
| `[X]` | Complete | Finished successfully |
| `[!]` | Failed | Error occurred |
| `[⏸️]` | Paused | Awaiting human input |

---

## 📂 File Locations

```
implementation-plans/
├── {planId}-implementation-plan.md       # Task checklist
└── {planId}-implementation-notes.md      # Detailed log
```

---

## 🔄 Workflow Lifecycle

```
1. Start Workflow → Generate Plan ID
2. Execute Tasks → Update plan after each
3. [Interruption] → Plan saved automatically
4. Resume → Load plan, skip completed tasks
5. Complete → All tasks marked [X]
```

---

## 📊 Progress Tracking

Every plan shows:
- **Total Tasks**: e.g., 52
- **Completed**: e.g., 24
- **Remaining**: e.g., 28
- **Progress**: e.g., 46.2%

---

## 🎯 Task ID Scheme

- Top-level: `1`, `2`, `3`, `4`
- Sub-tasks: `1.1`, `1.2`, `1.3`
- Sub-sub: `1.1.1`, `1.1.2`
- Dynamic: Appended as needed

---

## 💡 Pro Tips

✅ **Always note your Plan ID** when starting
✅ **Check progress** before resuming
✅ **Don't delete** plan files (audit trail)
✅ **Archive** completed plans periodically
✅ **Multiple workflows** can run in parallel

---

## 🆘 Common Issues

### Plan Not Found
```
❌ Plan ID 'XXXXXX-XXXXXX' not found
```
→ Check available plans: `ls implementation-plans/`

### Workflow Complete
```
✅ All tasks complete (52/52)
```
→ No action needed, workflow finished

### Want to Restart
```
"Create a [Entity] Service"
```
→ Generates NEW plan ID, fresh start

---

## 📝 Example Session

```
# Session 1
USER: "Create a Todo Service"
AGENT: 📋 Plan ID: 20251101-143022
       ✅ Steps 1-3 complete
       [Timeout]

# Session 2 (later)
USER: "Resume workflow 20251101-143022"
AGENT: 📋 Resuming from Task 4.3...
       ✅ Steps 4-5 complete
       ✅ Workflow complete!
```

---

## 📚 Full Docs

- `MEMORY-RESTARTABILITY-GUIDE.md` - Complete guide
- `server/AGENTS.MD` - Workflow system docs
- `implementation-plans/README.md` - Directory info

