# Human-in-the-Loop Agentic Workflow Pattern

**Version 2.0 - Architectural Abstraction**

---

## Table of Contents

1. [Core Philosophy](#core-philosophy)
2. [System Architecture](#system-architecture)
3. [Key Design Patterns](#key-design-patterns)
4. [Workflow Phases](#workflow-phases)
5. [State Management](#state-management)
6. [Novel Contributions](#novel-contributions)

---

## Core Philosophy

### The Problem Space

AI agents executing complex, multi-step tasks face several challenges:
- **Lack of persistence** - No memory across interruptions
- **No verifiability** - Hard to trace decisions to requirements
- **Opacity** - Users don't understand what will happen before it starts
- **All-or-nothing execution** - Can't pause, review, and resume
- **No checkpoint recovery** - Must restart from scratch after failures

### The Solution Pattern

A **two-phase workflow architecture** that separates **understanding** from **execution**, combined with **persistent markdown state** and **invariant-driven step validation**.

```mermaid
graph LR
    A[User Request] --> B{Analysis Phase}
    B --> C[Task Classification]
    C --> D[Coherence Validation]
    D --> E[Dependency Graph]
    E --> F[Invariant Validation]
    F --> G[Human Review]
    G --> H{Approved?}
    H -->|No| I[Refine Analysis]
    I --> E
    H -->|Yes| J[Store Plan]
    J --> K{Execution Phase}
    K --> L[Execute Steps]
    L --> M{Step Complete?}
    M -->|Yes| N{More Steps?}
    N -->|Yes| L
    N -->|No| O[Complete]
    M -->|Error| P[Save State]
    P --> Q[Human Intervention]
    Q --> K
```

---

## System Architecture

### Three-Tier Structure

```mermaid
graph TD
    subgraph "Tier 1: Request Router"
        A[Entry Point] --> B{New or Resume?}
        B -->|New| C[Analysis Router]
        B -->|Resume| D[Continuation Router]
    end
    
    subgraph "Tier 2: Task Classifiers"
        C --> E[Task Type Detection]
        E --> F[Coherence Validation]
        F --> G[Invariant Checking]
        G --> H[Plan Generation]
    end
    
    subgraph "Tier 3: Task Executors"
        D --> I{Execution State?}
        H --> I
        I -->|Fresh| J[NEW Executor]
        I -->|Interrupted| K[RESUME Executor]
        J --> L[Execute Workflow]
        K --> L
    end
    
    subgraph "Persistent State"
        M[(Plan Registry)]
        N[(Router Analysis)]
        O[(Implementation Plan)]
        P[(Execution Notes)]
    end
    
    H --> M
    H --> N
    L --> O
    L --> P
```

### Component Responsibilities

| Tier | Component | Responsibility | Output |
|------|-----------|---------------|--------|
| **1** | Entry Router | Detect request type (new/resume) | Delegation target |
| **2A** | Analysis Router | Understand intent, classify task type | Router analysis file |
| **2B** | Coherence Validator | Ensure single logical root task | Pass/Fail verdict |
| **2C** | Invariant Checker | Validate sufficient unambiguous info | Validation report |
| **3A** | NEW Executor | Execute fresh workflow | Implementation artifacts |
| **3B** | RESUME Executor | Continue from checkpoint | Updated artifacts |

---

## Key Design Patterns

### Pattern 1: Invariant-Driven Execution

**Concept**: Each workflow step declares required preconditions. Execution halts if invariants are unsatisfied.

```mermaid
stateDiagram-v2
    [*] --> CheckInvariants
    CheckInvariants --> AllSatisfied: ✅ All Pass
    CheckInvariants --> SomeFailed: ❌ Some Fail
    
    AllSatisfied --> ExecuteStep
    ExecuteStep --> ProduceArtifacts
    ProduceArtifacts --> NextStepInvariants
    
    SomeFailed --> RequestInfo: Ask User
    RequestInfo --> Override: User Provides Info
    Override --> CheckInvariants
    
    SomeFailed --> Abort: User Cancels
    Abort --> [*]
    
    NextStepInvariants --> CheckInvariants
```

**Benefits**:
- **Deterministic**: Same inputs → Same outputs
- **Idempotent**: Can safely re-run steps
- **Traceable**: Know exactly why execution stopped
- **Self-documenting**: Invariants explain requirements

**Example** (using service creation as illustration):

```markdown
## Step Invariants

**Required Before Execution**:
- ✅ Entity name specified and validated
- ✅ No naming conflicts in codebase
- ✅ Schema requirements approved by human
- ✅ Operation signatures defined

**Produced After Execution**:
- ✅ Schema file created at {path}
- ✅ Schema exports valid TypeScript interface
- ✅ Schema compiles without errors
```

---

### Pattern 2: Two-Phase Workflow (Analysis → Execution)

**Concept**: Separate understanding from doing. Humans approve the plan before execution starts.

```mermaid
sequenceDiagram
    participant User
    participant Router
    participant Analyzer
    participant Executor
    participant Storage
    
    User->>Router: "Create X with Y and Z"
    Router->>Analyzer: Classify & Analyze
    Analyzer->>Analyzer: Detect Task Type
    Analyzer->>Analyzer: Build Dependency Graph
    Analyzer->>Analyzer: Validate Invariants
    Analyzer->>User: Present Breakdown
    User->>Analyzer: Confirm/Reject/Modify
    
    alt User Confirms
        Analyzer->>Storage: Save Analysis (Plan ID)
        Analyzer->>User: ✅ Plan ID: 20251103-143022
        Note over User: Review Breakpoint
        User->>Executor: "Execute Plan ID"
        Executor->>Storage: Load Analysis
        Executor->>Executor: Execute Workflow
        Executor->>Storage: Save Artifacts
        Executor->>User: ✅ Complete
    else User Rejects
        Analyzer->>User: Workflow Canceled
    end
```

**Key Insight**: The **review breakpoint** is not after execution (too late) but **before** execution (when changes are cheap).

---

### Pattern 3: Persistent Workflow State

**Concept**: Store workflow state in human-readable markdown files. These become the "memory" of the system.

```mermaid
graph TD
    subgraph "State Files"
        A[Router Analysis<br/>20251103-143022.router-analysis.md]
        B[Implementation Plan<br/>20251103-143022-implementation-plan.md]
        C[Execution Notes<br/>20251103-143022-implementation-notes.md]
        D[Registry<br/>plan-registry.json]
    end
    
    subgraph "Lifecycle"
        E[Analysis Phase] --> A
        A --> D
        F[Execution Start] --> B
        B --> D
        G[During Execution] --> C
        C --> B
        B --> D
    end
    
    subgraph "Resumability"
        H[Interruption] --> B
        B --> I[Load State]
        I --> J[Find Checkpoint]
        J --> K[Resume Execution]
        K --> C
    end
```

**Structure of State Files**:

**Router Analysis** (created in Analysis Phase):
```markdown
# Router Analysis

**Plan ID**: 20251103-143022
**Task Type**: {TYPE}
**Entity**: {NAME}

## Task Hierarchy
1. Root Task
   1.1 Subtask A
   1.2 Subtask B

## Invariant Validation
✅ All preconditions satisfied

## User Confirmation
Confirmed at 2025-11-03T14:30:22Z
```

**Implementation Plan** (created at Execution Start):
```markdown
# Implementation Plan

**Plan ID**: 20251103-143022
**Status**: In Progress

## Tasks
- [X] 1. First step (Completed: Schema created)
- [⏳] 2. Second step (In Progress)
- [ ] 3. Third step
- [ ] 4. Fourth step

## Progress
**Completed**: 1/4 (25%)
```

---

### Pattern 4: Task Type Polymorphism

**Concept**: Extensible task type system where each type is a pluggable handler with its own workflow.

```mermaid
classDiagram
    class TaskTypeHandler {
        <<abstract>>
        +classify(request)
        +validateInvariants()
        +executeNEW(planId)
        +executeRESUME(planId)
    }
    
    class ServiceCreationHandler {
        +classify(request)
        +validateInvariants()
        +executeNEW(planId)
        +executeRESUME(planId)
    }
    
    class OperationAdditionHandler {
        +classify(request)
        +validateInvariants()
        +executeNEW(planId)
        +executeRESUME(planId)
    }
    
    class RefactorHandler {
        +classify(request)
        +validateInvariants()
        +executeNEW(planId)
        +executeRESUME(planId)
    }
    
    class UndetectableHandler {
        +classify(request)
        +validateInvariants()
        +executeNEW(planId)
        +executeRESUME(planId)
    }
    
    TaskTypeHandler <|-- ServiceCreationHandler
    TaskTypeHandler <|-- OperationAdditionHandler
    TaskTypeHandler <|-- RefactorHandler
    TaskTypeHandler <|-- UndetectableHandler
```

**Handler Characteristics**:
- **Classification Heuristics**: Pattern matching rules to detect task type
- **Invariants**: Required preconditions specific to this task type
- **NEW Workflow**: Step-by-step execution from scratch
- **RESUME Workflow**: Logic to continue from checkpoint
- **Allow Batch**: Whether multiple instances can be batched together

---

### Pattern 5: Coherence Validation

**Concept**: Ensure user requests represent a single logical root task, not multiple unrelated tasks.

```mermaid
graph TD
    A[Parse Request] --> B{Multiple Tasks?}
    
    B -->|Single Task| C[✅ COHERENT]
    
    B -->|Multiple Tasks| D{Same Task Type?}
    D -->|No| E[❌ INCOHERENT<br/>Different types]
    D -->|Yes| F{Allow Batch?}
    
    F -->|No| G[❌ INCOHERENT<br/>Type doesn't allow batch]
    F -->|Yes| H{Same Entity/Scope?}
    
    H -->|No| I[❌ INCOHERENT<br/>Different entities]
    H -->|Yes| J[✅ COHERENT<br/>Valid batch]
    
    E --> K[Reject or Request Split]
    G --> K
    I --> K
    
    C --> L[Proceed to Analysis]
    J --> L
```

**Examples**:

| Request | Root Tasks | Task Types | Same Type? | Allow Batch? | Same Entity? | Verdict |
|---------|-----------|------------|-----------|--------------|--------------|---------|
| "Create Todo Service" | 1 | CREATE_SERVICE | N/A | N/A | N/A | ✅ COHERENT |
| "Add shareTodo and archiveTodo to Todo" | 2 | ADD_OPERATION, ADD_OPERATION | ✅ | ✅ | ✅ | ✅ COHERENT |
| "Add shareTodo and implement auth" | 2 | ADD_OPERATION, ADD_FEATURE | ❌ | N/A | N/A | ❌ INCOHERENT |
| "Create Todo and User services" | 2 | CREATE_SERVICE, CREATE_SERVICE | ✅ | ❌ | N/A | ❌ INCOHERENT |
| "Add shareTodo to Todo and assignTask to Task" | 2 | ADD_OPERATION, ADD_OPERATION | ✅ | ✅ | ❌ | ❌ INCOHERENT |

---

### Pattern 6: Hierarchical Task Decomposition

**Concept**: Break complex tasks into hierarchical subtasks with explicit dependencies.

```mermaid
graph TD
    subgraph "Task Hierarchy"
        A[1. Root Task<br/>CREATE_SERVICE: Todo]
        A --> B[1.1 Define Requirements]
        A --> C[1.2 Create Schema]
        A --> D[1.3 Implement Operations]
        
        D --> E[1.3.1 ADD_OPERATION: create]
        D --> F[1.3.2 ADD_OPERATION: read]
        D --> G[1.3.3 ADD_OPERATION: update]
        D --> H[1.3.4 ADD_OPERATION: delete]
        
        A --> I[1.4 Integration & Testing]
    end
    
    style A fill:#e1f5ff
    style B fill:#fff4e1
    style C fill:#fff4e1
    style D fill:#e1f5ff
    style E fill:#f0f0f0
    style F fill:#f0f0f0
    style G fill:#f0f0f0
    style H fill:#f0f0f0
    style I fill:#fff4e1
```

**Execution Model**:
- All tasks execute **sequentially** (no parallelization)
- Child tasks cannot start until parent completes
- Sibling tasks execute in order (1.1 → 1.2 → 1.3 → ...)
- Task IDs enable precise checkpoint identification

---

### Pattern 7: Delegation Pattern (Orchestration vs Implementation)

**Concept**: High-level tasks delegate to lower-level reusable workflows.

```mermaid
sequenceDiagram
    participant User
    participant OrchestratorTask as Orchestrator Task<br/>(e.g., CREATE_SERVICE)
    participant ImplementorTask as Implementor Task<br/>(e.g., ADD_OPERATION)
    
    User->>OrchestratorTask: Execute
    
    Note over OrchestratorTask: Define high-level requirements
    OrchestratorTask->>OrchestratorTask: Get service requirements approved
    OrchestratorTask->>OrchestratorTask: Batch approve all operations
    OrchestratorTask->>OrchestratorTask: Create base schema
    
    loop For each operation
        OrchestratorTask->>ImplementorTask: Delegate (with context)
        Note over ImplementorTask: Context: parent plan ID, entity, operation
        ImplementorTask->>ImplementorTask: Skip requirements (already approved)
        ImplementorTask->>ImplementorTask: Create models
        ImplementorTask->>ImplementorTask: Create repository methods
        ImplementorTask->>ImplementorTask: Create service methods
        ImplementorTask->>ImplementorTask: Create route handlers
        ImplementorTask-->>OrchestratorTask: Complete
    end
    
    OrchestratorTask->>OrchestratorTask: Final integration
    OrchestratorTask->>User: Service complete
```

**Key Benefits**:
- **DRY**: Implementor task reused multiple times
- **Context-Aware**: Implementor detects delegated mode, skips redundant steps
- **Single Responsibility**: Orchestrator defines "what", Implementor defines "how"

---

### Pattern 8: Strategic Approval Gates

**Concept**: Not all steps require approval. Place gates where human judgment adds value.

```mermaid
graph TD
    A[Start] --> B[Define Requirements]
    B --> C{Human Approval<br/>Required}
    C -->|Yes| D[Wait for Approval]
    D -->|Approved| E[Generate Schema]
    D -->|Rejected| B
    
    E --> F[Generate Models]
    F --> G[Generate Repository]
    G --> H[Generate Service]
    H --> I[Generate Routes]
    
    I --> J{Human Approval<br/>Required}
    J -->|Yes| K[Wait for Final Approval]
    K -->|Approved| L[Integration]
    K -->|Rejected| M[Fix Issues]
    M --> I
    
    L --> N[End]
    
    style C fill:#ffcccc
    style J fill:#ffcccc
    style D fill:#ffffcc
    style K fill:#ffffcc
```

**Approval Strategy**:

| Step | Approval? | Reason |
|------|-----------|--------|
| Requirements Definition | ✅ YES | High-level design decisions |
| Schema Generation | ❌ NO | Deterministic from requirements |
| Model Generation | ❌ NO | Follows established patterns |
| Repository Implementation | ❌ NO | Standard CRUD operations |
| Service Implementation | ❌ NO | Thin layer over repository |
| Route Handlers | ❌ NO | Standard REST conventions |
| Final Integration | ✅ YES | Verify complete system works |

**Philosophy**: Approve **intent and design**, automate **implementation and patterns**.

---

## Workflow Phases

### Phase 1: Request Routing

```mermaid
flowchart TD
    A[User Request] --> B{Contains Plan ID?}
    
    B -->|No| C[NEW REQUEST]
    C --> D[Delegate to<br/>Analysis Router]
    
    B -->|Yes| E{Request Type?}
    E -->|Review/Modify| F[REVIEW REQUEST]
    E -->|Execute/Resume| G[EXECUTION REQUEST]
    
    F --> H[Delegate to<br/>Review Router]
    G --> I{Plan Status?}
    
    I -->|analysis_complete| J[Delegate to<br/>Task Executor NEW]
    I -->|in_progress| K[Delegate to<br/>Task Executor RESUME]
    I -->|completed| L[Inform: Already Complete]
```

### Phase 2: Analysis (NEW Requests)

```mermaid
stateDiagram-v2
    [*] --> ParseRequest
    
    ParseRequest --> ClassifyTaskType
    ClassifyTaskType --> ValidateCoherence
    
    ValidateCoherence --> Incoherent: ❌ Fail
    ValidateCoherence --> BuildGraph: ✅ Pass
    
    Incoherent --> RequestClarification
    RequestClarification --> [*]: User cancels
    RequestClarification --> ParseRequest: User refines
    
    BuildGraph --> PresentBreakdown
    PresentBreakdown --> WaitForConfirmation
    
    WaitForConfirmation --> ValidateInvariants: User confirms
    WaitForConfirmation --> BuildGraph: User modifies
    WaitForConfirmation --> [*]: User rejects
    
    ValidateInvariants --> InvariantsFail: ❌ Some Fail
    ValidateInvariants --> GeneratePlanID: ✅ All Pass
    
    InvariantsFail --> RequestInfo
    RequestInfo --> ValidateInvariants: Info provided
    RequestInfo --> [*]: User cancels
    
    GeneratePlanID --> SaveAnalysis
    SaveAnalysis --> UpdateRegistry
    UpdateRegistry --> [*]: Analysis Complete
```

### Phase 3: Execution (Task Handlers)

```mermaid
stateDiagram-v2
    [*] --> DetermineMode
    
    DetermineMode --> NEW: No implementation plan
    DetermineMode --> RESUME: Implementation plan exists
    
    state NEW {
        [*] --> CreateImplementationPlan
        CreateImplementationPlan --> ExecuteStep1
        ExecuteStep1 --> ExecuteStep2
        ExecuteStep2 --> ExecuteStepN
    }
    
    state RESUME {
        [*] --> LoadImplementationPlan
        LoadImplementationPlan --> FindCheckpoint
        FindCheckpoint --> ResumeFromCheckpoint
        ResumeFromCheckpoint --> ContinueSteps
    }
    
    state ExecuteStepN {
        [*] --> CheckInvariants
        CheckInvariants --> RunActions: ✅ Pass
        CheckInvariants --> Halt: ❌ Fail
        RunActions --> UpdateState
        UpdateState --> SelfVerify
        SelfVerify --> [*]: ✅ Success
        SelfVerify --> Halt: ❌ Fail
    }
    
    NEW --> Complete
    RESUME --> ContinueSteps
    ContinueSteps --> Complete
    
    ExecuteStepN --> ApprovalGate: If required
    ApprovalGate --> Paused: Wait for human
    Paused --> ExecuteStepN: Approved
    Paused --> [*]: Rejected
    
    Halt --> SaveCheckpoint
    SaveCheckpoint --> [*]: User can resume later
    
    Complete --> UpdateRegistry
    UpdateRegistry --> [*]
```

---

## State Management

### State Lifecycle

```mermaid
stateDiagram-v2
    [*] --> analysis_pending: User submits request
    
    analysis_pending --> analysis_complete: Router analysis saved
    analysis_complete --> in_progress: User starts execution
    
    in_progress --> paused: Human approval needed
    paused --> in_progress: Human approves
    
    in_progress --> completed: All tasks done
    in_progress --> failed: Error occurred
    
    paused --> cancelled: User cancels
    analysis_complete --> cancelled: User cancels
    
    failed --> in_progress: User resumes after fix
    failed --> cancelled: User abandons
    
    completed --> [*]
    cancelled --> [*]
```

### Registry Structure

**Purpose**: Central index of all plans with fast lookup

```json
{
  "plans": [
    {
      "planId": "20251103-143022",
      "taskType": "CREATE_SERVICE",
      "entity": "Todo",
      "status": "completed",
      "createdAt": "2025-11-03T14:30:22Z",
      "updatedAt": "2025-11-03T15:45:10Z",
      "completedAt": "2025-11-03T15:45:10Z",
      "files": {
        "routerAnalysis": "implementation-plans/20251103-143022.router-analysis.md",
        "implementationPlan": "implementation-plans/20251103-143022-implementation-plan.md",
        "implementationNotes": "implementation-plans/20251103-143022-implementation-notes.md"
      },
      "userRequest": "Create Todo Service with CRUD operations",
      "metadata": {
        "coherenceStatus": "PASS",
        "invariantsStatus": "ALL_PASS",
        "allowBatch": false,
        "subtaskCount": 12,
        "estimatedDuration": "15-20 min"
      }
    }
  ]
}
```

### Checkpoint Recovery Strategy

```mermaid
graph TD
    A[Load Implementation Plan] --> B[Parse All Tasks]
    B --> C[Scan Task Statuses]
    
    C --> D{Find First [ ]}
    D -->|Found| E[Verify Prerequisites]
    E --> F{All Prerequisites [X]?}
    F -->|Yes| G[✅ Valid Checkpoint]
    F -->|No| H[❌ Invalid State]
    
    D -->|Not Found| I{Any [⏳]?}
    I -->|Yes| J[Last task was interrupted]
    J --> K[Determine Safe Restart]
    K --> G
    I -->|No| L[All tasks [X]]
    L --> M[Already Complete]
    
    G --> N[Resume Execution]
    H --> O[Report Error to User]
    M --> P[Inform User]
```

---

## Novel Contributions

### 1. **Separation of Analysis and Execution**

**Traditional**: Agent immediately starts executing upon receiving request.

**This Pattern**: Agent first analyzes, presents plan, gets approval, THEN executes.

**Impact**: 
- Users can review before committing
- Cheaper to change plans than code
- Clear audit trail of decisions

---

### 2. **Markdown as State Store**

**Traditional**: Use JSON/databases for state, logs for debugging.

**This Pattern**: Use human-readable markdown for ALL state and progress tracking.

**Impact**:
- Humans can read/edit plans directly
- Git-friendly (version control, diffs, merges)
- Self-documenting execution history
- No impedance mismatch (same format for AI and humans)

---

### 3. **Invariant-Driven Steps**

**Traditional**: Sequential steps with error handling.

**This Pattern**: Each step declares required preconditions that MUST be satisfied.

**Impact**:
- Explicit dependencies
- Can't execute step N without completing steps 1..N-1
- Safe to retry failed steps
- Clear error messages (which invariant failed)

---

### 4. **Task Type Polymorphism**

**Traditional**: Monolithic agent handles all request types.

**This Pattern**: Pluggable task-type handlers, each with own classification and workflow.

**Impact**:
- Easy to add new task types
- Each handler maintains single responsibility
- Workflows can evolve independently
- Clear boundaries between task types

---

### 5. **Coherence as First-Class Concern**

**Traditional**: Agent tries to do whatever user asks, even if incoherent.

**This Pattern**: Explicit coherence validation before analysis begins.

**Impact**:
- Prevents scope creep
- Forces clarity in requirements
- Workflows maintain single responsibility
- Clear rejection criteria

---

### 6. **Dual-Mode Execution (NEW vs RESUME)**

**Traditional**: Restart from scratch or rely on external checkpointing.

**This Pattern**: Built-in checkpoint awareness, dedicated resume logic.

**Impact**:
- Resilient to interruptions
- Can pause for human approval
- No redundant work on resume
- Clear contract for resumability

---

### 7. **Progressive Disclosure with Approval Gates**

**Traditional**: Ask user about every decision (micro-approval) or no questions (auto-pilot).

**This Pattern**: Strategic gates where human judgment matters, automation elsewhere.

**Impact**:
- Efficient human attention usage
- Maintain control at key decision points
- Reduce approval fatigue
- Build trust through transparency

---

## Implementation as Markdown Specifications

**Current Implementation**: Pure markdown files that AI agents follow.

```
router/
├── ROUTER.MD                          # Entry point delegator
├── ROUTER.NEW.MD                      # Analysis workflow
├── ROUTER.RESUME.MD                   # Review workflow
└── ROUTER.examples.md                 # Classification examples

task-types/
├── {TYPE}.MD                          # Task type delegator
├── {TYPE}.NEW.MD                      # Fresh execution workflow
├── {TYPE}.RESUME.MD                   # Resume workflow
├── {TYPE}.invariant.md                # Invariants definition
└── {TYPE}.examples.md                 # Task-specific examples

implementation-plans/
├── {plan-id}.router-analysis.md       # Analysis output
├── {plan-id}-implementation-plan.md   # Execution state
├── {plan-id}-implementation-notes.md  # Execution log
└── plan-registry.json                 # Central index
```

**Philosophy**: The markdown files ARE the implementation. The AI agent is the "interpreter."

**Future**: Could be implemented as:
- Executable state machines
- Workflow orchestration systems (Temporal, Airflow)
- Language-specific frameworks
- IDE extensions

The **pattern** is language/platform-agnostic.

---

## Extensibility Examples

### Adding a New Task Type

```mermaid
graph LR
    A[Define Task Type] --> B[Create Invariants]
    B --> C[Create Classification Rules]
    C --> D[Implement NEW Workflow]
    D --> E[Implement RESUME Workflow]
    E --> F[Add to Router Registry]
    F --> G[Test]
    G --> H[Deploy]
```

**Steps**:
1. Create `{TYPE}.invariant.md` - Define preconditions
2. Create `{TYPE}.MD` - Delegator logic (NEW vs RESUME)
3. Create `{TYPE}.NEW.MD` - Fresh execution steps
4. Create `{TYPE}.RESUME.MD` - Resume logic
5. Update `ROUTER.NEW.MD` - Add classification heuristics
6. Add to supported types table in `ROUTER.MD`

**Examples of Additional Task Types**:
- `ADD_AUTHENTICATION` - Implement auth layer
- `ADD_OBSERVABILITY` - Add logging/tracing/metrics
- `OPTIMIZE_PERFORMANCE` - Performance tuning
- `MIGRATE_SCHEMA` - Database migrations
- `ADD_VALIDATION` - Input validation layer
- `CREATE_INTEGRATION` - External service integration

---

## Comparison with Traditional Approaches

| Aspect | Traditional Agent | This Pattern |
|--------|------------------|--------------|
| **Planning** | Implicit, in agent's "mind" | Explicit, stored as markdown |
| **Review** | After execution (too late) | Before execution (cheap changes) |
| **Resumability** | Restart from scratch | Resume from checkpoint |
| **State** | In memory or opaque DB | Human-readable markdown files |
| **Traceability** | Logs (append-only) | Plans (structured, queryable) |
| **Task Handling** | Monolithic agent | Pluggable task-type handlers |
| **Coherence** | Hope for the best | Explicit validation |
| **Approval** | All or nothing | Strategic gates |
| **Extensibility** | Modify core agent | Add new task type handler |
| **Human Role** | Observer or micro-manager | Strategic decision maker |

---

## Summary

This pattern enables **trustworthy, resumable, human-guided AI workflows** through:

1. **Two-Phase Design**: Separate analysis from execution
2. **Persistent State**: Markdown as workflow memory
3. **Invariant Validation**: Each step has clear prerequisites
4. **Coherence Checking**: Single logical task per workflow
5. **Task Polymorphism**: Pluggable, extensible handlers
6. **Dual-Mode Execution**: Built-in resumability
7. **Strategic Approvals**: Human judgment where it matters

The result is a system where:
- ✅ Users understand what will happen before it happens
- ✅ Execution can be interrupted and resumed reliably
- ✅ Every decision is traceable to requirements
- ✅ The system is transparent, not a black box
- ✅ New workflows can be added without modifying core logic
- ✅ Human attention is used efficiently

**Philosophy**: AI agents are powerful executors but need **structure, memory, and human guidance** for complex, multi-step tasks.

---

**End of Pattern Document**

