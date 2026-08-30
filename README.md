# 🏦 Enterprise Payment Orchestrator & Fraud Monitor

> High-resilience, multi-stage transactional frontend architecture simulating real-time interaction with distributed banking microservices, strict state machine governance, and idempotency guarantees.

---

## 📌 Overview

In mission-critical financial applications, UI state must strictly reflect distributed transactional stages while guaranteeing zero duplicate transactions during network latency or unexpected disconnections.

This project implements a **Senior Frontend Architecture** designed for high-concurrency BFSI (Banking, Financial Services, and Insurance) systems, demonstrating:

- **Strict Finite State Machine (FSM):** Elimination of impossible UI states during async execution via pure functional reducers.
- **Client-Side Idempotency Protocol:** Generation of cryptographic `Idempotency-Key` headers per transaction intent to ensure idempotency across network retries.
- **Circuit Isolation & Resilient Error Boundaries:** Granular fault tolerance preventing microservice exceptions from crashing the application shell.
- **Audit Ledger & Telemetry:** Immutable transactional log tracking origin-to-target movements, UUID idempotency keys, and status changes in real time.

---

## 🏛️ System Architecture & Transaction Flow

[ UI Client (React) ]
│
├── 1. Generates cryptographic Idempotency-Key (UUID v4)
│
├── 2. Dispatches SUBMIT_PAYMENT -> State: FRAUD_CHECK_PENDING
│       └──> Calls [ Fraud Detection Microservice ] (Score evaluation)
│
├── 3. On Approval -> State: AUTHORIZED
│       └──> Calls [ Core Banking Ledger / Settlement Service ]
│
└── 4. On Settlement -> State: SETTLED
└──> Appends entry into Immutable Audit Ledger

---

## 🛠️ Tech Stack & Key Decisions

| Technology | Purpose / Architectural Justification |
| :--- | :--- |
| **React + TypeScript** | Strict typing with `verbatimModuleSyntax` ensuring zero runtime type mismatch and clean module boundaries. |
| **Custom FSM (Finite State Machine)** | Pure reducer preventing invalid state leaps (`DRAFT` $\rightarrow$ `FRAUD_CHECK_PENDING` $\rightarrow$ `AUTHORIZED` $\rightarrow$ `SETTLED`). |
| **Zod** | Schema definition and strict input contract validation prior to network dispatch. |
| **Tailwind CSS v4** | Clean, dark-mode corporate banking interface with accessible feedback and responsive layouts. |
| **Vitest** | Unit testing suite covering state machine transitions, edge cases, and idempotency invariants. |

---

## 🚀 Key Scenarios to Test

The interface includes quick-test presets to evaluate distributed scenarios:

1. **Escenario OK (Standard Flow):** Runs the full transaction lifecycle through all 4 stages resulting in `SETTLED` status and ledger recording.
2. **Test Fraude (Risk Engine Failure):** Triggers transactions above velocity thresholds, demonstrating graceful short-circuiting at stage 2 with detailed risk score telemetry.
3. **Test Error Core (Settlement Exception):** Simulates a backend ledger freeze, demonstrating localized exception handling and recovery actions.

---

## 🧪 Unit Testing Suite

The project includes deterministic unit tests covering:
* Initial state validation.
* State transitions from `DRAFT` to `FRAUD_CHECK_PENDING`.
* Risk engine rejection and state freezing.
* Settlement finalization to `SETTLED`.
* Rejection of illegal state transitions.
* Cryptographic UUID v4 format verification for idempotency keys.

Run tests:
```bash
npm test
💻 Getting Started
Bash
# 1. Clone the repository
git clone [https://github.com/your-username/payment-orchestrator.git](https://github.com/your-username/payment-orchestrator.git)
cd payment-orchestrator

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Run test suite
npm test