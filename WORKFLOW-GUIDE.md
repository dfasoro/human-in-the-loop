# Agentic Workflow System - Quick Reference Guide

This guide provides a quick overview of the agentic workflow system with input invariants and self-confirmation capabilities.

## 🎯 System Overview

The agentic workflow system ensures **100% accuracy** through:
- ✅ **Input Invariants**: Each step validates required inputs before execution
- ✅ **Self-Confirmation**: Each step verifies its outputs after execution
- ✅ **Human Approval**: Critical checkpoints prevent errors
- ✅ **Token Efficiency**: Reads only what's necessary
- ✅ **Idempotency**: Steps can be re-run if requirements change

## 📋 Workflows

### Workflow 1: Create API Service
**Trigger**: `"Create a {Entity} Service"`  
**Example**: `"Create a Todo Service"`

**When to use**:
- Building a new REST API resource from scratch
- Need full CRUD operations (Create, Read, Update, Delete, List)
- Starting with zero existing code for this entity

**Steps**:
```
STEP 1: Create Requirements Document       [Human Approval Required ✅]
STEP 2: Create Database Schema            [Auto]
STEP 3: Create API Models                 [Auto]
STEP 4: Create Repository                 [Auto]
STEP 5: Create Service                    [Conditional Approval ⚠️]
STEP 6: Create Routes                     [Auto]
STEP 7: Final Integration Check           [Human Approval Required ✅]
```

**Output**:
- `requirements/{entity}-requirements.md`
- `server/db-schema/schema.ts` (updated)
- `server/api-models/{entity}Models.ts`
- `server/repository/{Entity}Repository.ts`
- `server/service/{Entity}Service.ts`
- `routes/{entities}/+server.ts`
- `routes/{entities}/[id]/+server.ts`

---

### Workflow 2: Add Operation to Existing Service
**Trigger**: `"Add {operation} to {Entity} Service"`  
**Example**: `"Add shareTodo operation to Todo Service"`

**When to use**:
- Service already exists
- Need to add a new operation (not standard CRUD)
- Extending functionality without rebuilding everything

**Steps**:
```
STEP A1: Create Operation Requirements     [Human Approval Required ✅]
STEP A2: Update Database Schema (if needed) [Auto - Conditional]
STEP A3: Update API Models                 [Auto]
STEP A4: Update Repository                 [Auto]
STEP A5: Update Service                    [Conditional Approval ⚠️]
STEP A6: Update Routes                     [Auto]
STEP A7: Integration Check                 [Human Approval Required ✅]
```

**Output**:
- `requirements/{entity}-{operation}-requirements.md`
- Updates to existing files across all layers
- New route file (if needed)

---

## 🚀 How to Use

### Example 1: Create a New Service

```
YOU: "Create a Todo Service"

AGENT: 
📝 STEP 1: Creating requirements document...
✅ Created: requirements/todo-requirements.md

[Requirements document shown]

🙋 WAITING FOR YOUR APPROVAL
Please review the requirements above.
Reply "approved" to continue or provide changes.

YOU: "approved"

AGENT:
✅ STEP 2: Database schema created
✅ STEP 3: API models created
✅ STEP 4: Repository created
✅ STEP 5: Service created
✅ STEP 6: Routes created
✅ STEP 7: Integration check complete

📊 INTEGRATION REPORT:
[Shows all created files and connections]

🎉 Todo Service is complete and ready for testing!
```

### Example 2: Add an Operation

```
YOU: "Add shareTodo operation to Todo Service"

AGENT:
🔍 Verifying base service exists...
✅ Todo service found

📝 STEP A1: Creating operation requirements...
✅ Created: requirements/todo-shareTodo-requirements.md

[Operation requirements shown]

🙋 WAITING FOR YOUR APPROVAL
Please review the operation requirements.
Reply "approved" to continue or provide changes.

YOU: "approved"

AGENT:
✅ STEP A2: Database schema updated (todoSharesTable added)
✅ STEP A3: API models updated
✅ STEP A4: Repository updated
✅ STEP A5: Service updated
✅ STEP A6: Routes updated
✅ STEP A7: Integration check complete

📊 OPERATION TRACE:
POST /todos/{id}/share → TodoService.shareTodoForUser() → TodoRepository.shareTodoWithUserForUser() → DB

🎉 shareTodo operation is complete and ready for testing!
```

---

## 🔐 Input Invariants

Each step validates its inputs before execution:

| Step | Required Invariants |
|------|-------------------|
| STEP 1 | None (starting point) |
| STEP 2 | Requirements doc exists & approved |
| STEP 3 | Requirements doc + Schema exists |
| STEP 4 | Schema + Types exported |
| STEP 5 | Repository + API models exist |
| STEP 6 | Service + API models exist |
| STEP 7 | All previous steps completed |

**If any invariant fails**: Agent HALTS and reports the missing requirement clearly.

---

## ✅ Self-Confirmation

Each step runs a checklist after execution:

**Example (STEP 4 - Create Repository)**:
- [ ] Extends `BaseRepository`
- [ ] All CRUD operations implemented
- [ ] User-scoped methods use `*ForUser` base methods
- [ ] Method names include "ForUser" if user-scoped
- [ ] Interface defined and exported
- [ ] No compilation errors

**If self-confirmation fails**: Agent reports the issue and requests human review.

---

## 🙋 Human Approval Checkpoints

### Required Approval Points

1. **STEP 1 / A1**: Requirements document
   - **Why**: Ensures correct understanding before coding
   - **Action**: Review requirements, approve or request changes

2. **STEP 7 / A7**: Integration report
   - **Why**: Final verification before deployment
   - **Action**: Review integration, test, approve or request fixes

3. **STEP 5 / A5** (Conditional): Service with custom logic
   - **Why**: Complex business logic needs review
   - **Action**: Review service implementation

### How to Approve

Simply reply:
- `"approved"` - Proceed to next step
- `"Change: ..."` - Request specific modifications
- `"Regenerate with ..."` - Provide new requirements

---

## 📊 Token Efficiency

The system maximizes efficiency:

1. **Requirements cached**: Read once, used throughout workflow
2. **Targeted reads**: Only reads necessary file sections
3. **Template-driven**: Repetitive code uses patterns
4. **Incremental updates**: Operation workflow only touches affected files
5. **Minimal validation**: Checks only changed code

**Result**: Typical "Create Service" workflow uses ~40% fewer tokens than manual implementation.

---

## 🎯 Best Practices

### For Creating Services

1. **Be specific in initial request**: "Create a Todo Service with title, description, due date, and completion status"
2. **Review requirements carefully**: This is your chance to catch issues early
3. **Approve in stages**: Don't rush through approval checkpoints
4. **Test after STEP 7**: Use integration report to guide testing

### For Adding Operations

1. **Name operations clearly**: "shareTodo", "archiveTodo", "bulkDeleteTodos"
2. **Specify database needs upfront**: "This will need a new todo_shares table"
3. **Define business rules precisely**: "Cannot share with self, no duplicate shares"
4. **Clarify side effects**: "Send notification to recipient"

### General Tips

1. **One entity at a time**: Don't mix "Create Todo and User services" in one request
2. **Use operation workflow for extensions**: Don't recreate entire service for one new endpoint
3. **Keep requirements documents**: They're permanent record of design decisions
4. **Iterate on requirements**: It's better to refine requirements than fix code

---

## 🔧 Troubleshooting

### "Invariant not satisfied" Error

**Problem**: Agent halts with missing invariant  
**Solution**: Check what's missing and provide it
```
Agent: "❌ Invariant failed: requirements/todo-requirements.md not found"
You: "Create the requirements document first"
Agent: Proceeds with STEP 1
```

### "Self-confirmation failed" Error

**Problem**: Agent's output doesn't meet checklist  
**Solution**: Review the specific failing item
```
Agent: "⚠️ Self-confirmation failed: Method names don't include 'ForUser'"
You: "Fix the method naming"
Agent: Regenerates with correct naming
```

### Want to Change Requirements Mid-Workflow

**Problem**: Realized requirements are wrong at STEP 4  
**Solution**: Stop, update requirements, restart
```
You: "Stop. Update requirements: add 'priority' field"
Agent: Updates requirements/todo-requirements.md
Agent: "Requirements updated. Restart from STEP 2? (Yes to regenerate)"
You: "Yes"
Agent: Regenerates from STEP 2 with new requirements
```

---

## 📚 Additional Resources

- **Full Workflow Details**: See `/server/AGENTS.MD`
- **Requirements Templates**: See `/requirements/README.md`
- **Layer-Specific Rules**: See `/server/{layer}/AGENTS.MD`
- **Architecture Pattern**: Controller-Service-Repository with Dependency Injection

---

## 🎓 Quick Command Reference

| What You Want | What To Say |
|---------------|-------------|
| New service | `"Create a {Entity} Service"` |
| Add operation | `"Add {operation} operation to {Entity} Service"` |
| Approve requirements | `"approved"` |
| Request changes | `"Change: {specific change}"` |
| View requirements | `"Show me the requirements for {entity}"` |
| Check workflow status | `"What step are we on?"` |
| Restart workflow | `"Restart the workflow from STEP {X}"` |

---

**Ready to start?** Just say:
- `"Create a Todo Service"`
- `"Create a User Service"`
- `"Create a Task Service"`
- Or any other entity you need!

The agent will guide you through the rest. 🚀

