# Requirements Directory

This directory stores requirement documents for the agentic workflow system.

## Purpose

Requirements documents serve as **input invariants** for the multi-step workflows defined in `/server/AGENTS.MD`. They ensure 100% accuracy by explicitly documenting what needs to be built before any code is generated.

## Document Types

### 1. Service Requirements
**Format**: `{entity}-requirements.md`  
**Example**: `todo-requirements.md`

Used for the **"Create API Service"** workflow (Steps 1-7).

**Required Sections**:
- Entity Name
- Business Requirements
- Fields
- Operations
- User Scoping
- Validation Rules
- Special Business Logic

### 2. Operation Requirements
**Format**: `{entity}-{operation}-requirements.md`  
**Example**: `todo-shareTodo-requirements.md`

Used for the **"Add Operation to Existing Service"** workflow (Steps A1-A7).

**Required Sections**:
- Operation Name
- HTTP Method
- Endpoint
- Description
- New Fields Needed
- Input Parameters
- Output
- User Scoping
- Authorization
- Business Rules
- Side Effects

## Workflow Integration

### Human Approval Checkpoints

Requirements documents **MUST** be approved by a human before proceeding:

1. **STEP 1 / A1**: Agent creates requirements document
2. **Human Review**: Reviews and approves/requests changes
3. **STEP 2+ / A2+**: Agent proceeds with implementation

This ensures:
- ✅ Correct understanding of requirements
- ✅ No wasted token usage on incorrect implementations
- ✅ 100% accuracy guarantee

### File Lifecycle

```
1. Agent creates requirements/{entity}-requirements.md
2. Human approves ✅
3. Agent creates all layers (schema, models, repository, service, routes)
4. Requirements document becomes permanent record
```

## Example Usage

### Creating a New Service

```bash
USER: "Create a Todo Service"

AGENT: Creates requirements/todo-requirements.md
HUMAN: Reviews and approves ✅
AGENT: Creates schema, models, repository, service, routes
AGENT: Presents integration report
```

### Adding an Operation

```bash
USER: "Add shareTodo operation to Todo Service"

AGENT: Creates requirements/todo-shareTodo-requirements.md
HUMAN: Reviews and approves ✅
AGENT: Updates necessary layers
AGENT: Presents operation trace
```

## Benefits

1. **Explicit Documentation**: All decisions are documented before coding
2. **Human-in-the-Loop**: Critical approval checkpoint prevents errors
3. **Traceability**: Requirements tie directly to generated code
4. **Idempotency**: Can regenerate code from requirements if needed
5. **Token Efficiency**: Single source of truth for all workflow steps

## Directory Structure

```
requirements/
├── README.md (this file)
├── todo-requirements.md (service requirements)
├── todo-shareTodo-requirements.md (operation requirements)
├── user-requirements.md (another service)
└── ... (more requirements as needed)
```

---

**Note**: This directory is managed by the agentic workflow system. Manual editing is allowed but should follow the required section structure.

