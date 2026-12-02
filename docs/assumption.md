# NeuralHire assumptions and business rules

These rules guide the design of the first version. The first section records rules from the requirements. The second section gives proposed answers to questions the team still needs to settle.

## Rules from the requirements

- **Project ownership.** Each project belongs to one client. A client can post several projects, each with a budget greater than zero. This gives each project an owner who can choose a freelancer and approve the work.

- **Freelancer skills and services.** A freelancer can choose several skills and services from the shared catalogue. For example, two freelancers can both list computer vision. This helps clients find people with the skills their project needs.

- **Proposals.** Freelancers can apply while a project is Open and withdraw their own proposal while it is Pending. This lets the client choose from people who are still available.

- **Delivery.** The assigned freelancer starts and submits the work. The project owner approves it before the project becomes Completed. This gives each person a clear responsibility.

- **Simulated payments.** An assignment can have several instalments. Each payment must be greater than zero, have a unique reference and fit within the remaining balance. This prevents counting the same instalment twice or recording more than the agreed amount.

- **Reviews.** After completion, the client and freelancer can each review the other once. Each rating must be a whole number from 1 to 5. This gives both people a voice and equal weight for that assignment.

- **Account access.** Clients and freelancers can register themselves. Staff accounts are created through a controlled process. This keeps staff permissions out of public registration.

- **Complaints.** A client or freelancer can track their own complaint. An administrator moves it from Open to In Review to Resolved. This gives the person who reported the issue a way to follow its progress.

## Proposed decisions for team review

-  **One proposal per freelancer per project.** Keep a withdrawn proposal in the project history and count it toward the limit. For example, a freelancer who withdraws from Project A can still apply to Project B. This keeps one application record for each freelancer and project.

-  **One selected freelancer per project.** When the owner accepts one pending proposal, create one assignment and close the remaining pending proposals together. This prevents two freelancers from being assigned the same job.

-  **Cancellation before assignment.** Allow the owner to cancel while the project is Open. This lets the client withdraw a posting before a freelancer has been given the work.

-  **When payments can start.** Allow the client to record the first simulated instalment as soon as an assignment exists. Allow later instalments while a balance remains, including after delivery. This supports deposits and final payments.

-  **Manager access.** Give managers read-only access to reports. This lets them monitor activity while administrators handle changes to marketplace records.

## Payment example

A client accepts a proposal for LKR 30,000. Under the proposed payment rule, the client can record a simulated deposit of LKR 10,000 immediately. Both participants then see LKR 20,000 remaining. When the client approves the work, the project becomes Completed. The balance reaches zero when the final LKR 20,000 payment is confirmed.
