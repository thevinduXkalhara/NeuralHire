# Use Case Specification: Neural Hire

## System Overview
**System Name:** Neural Hire (Freelancing Platform)  
**System Boundary:** Encompasses all core platform interactions for project management, bidding, execution, simulated payments, administration, and reporting.

### Actors
1. **Client:** Businesses or individuals posting projects, reviewing proposals, selecting freelancers, approving work, and recording simulated payments.
2. **Freelancer:** Service providers browsing open projects, submitting proposals, executing assigned work, and submitting deliverables.
3. **Administrator:** Platform moderators managing user accounts, categories, system records, and dispute/complaint resolution.
4. **Manager:** Oversight personnel with read-only access to platform analytics, activity reports, and monthly trends.

---

## 1. Shared Use Cases

### 1.1 Universal Use Cases (All Four Actors)
*Connected to: Client, Freelancer, Administrator, Manager*

* **Sign in:** Authenticate into the Neural Hire platform using registered credentials.
* **View dashboard:** Access a role-specific landing overview displaying relevant metrics, tasks, or shortcuts.
* **Sign out:** Securely terminate the active user session.

### 1.2 Participant Use Cases (Client & Freelancer)
*Connected to: Client, Freelancer*

* **Register account:** Create a new user profile on the platform as either a Client or a Freelancer.
* **View project progress:** Monitor active project milestones, status updates, and deliverable timelines.
* **View payment history and balance:** Review past simulated payment installments, transaction logs, and current account balances.
* **Rate and review the other participant:** Submit a rating and written feedback for the counterparty.
  * *Constraint / Note:* After project completion, once per participant.
* **Submit complaint:** File a formal dispute or issue report regarding a project, payment, or participant behavior.
* **Track own complaint:** Monitor the investigation status and resolution updates of previously submitted complaints.

---

## 2. Actor-Specific Use Cases

### 2.1 Client Use Cases
*Connected to: Client*

* **Manage organization profile:** Update company or client details, contact information, and billing preferences.
* **Publish project:** Create and post a new project listing with scope, budget, deadline, and required skills.
* **Edit own project:** Modify details of an existing project prior to awarding it.
* **Cancel open project:** Withdraw a project listing while it is still open for bidding *(proposed assumption)*.
* **View project history:** Access an archive of past, completed, and canceled projects.
* **Compare proposals:** Evaluate submitted freelancer bids side-by-side based on price, timeline, and profile ratings.
* **Accept proposal and select freelancer:** Award the project to a chosen freelancer.
  * *Constraint / Note:* Creates the assignment and closes bidding. (One click by the client triggers both system actions).
* **Reject proposal:** Decline a submitted freelancer bid.
* **Approve submitted work:** Review and formally accept deliverables submitted by the assigned freelancer.
* **Record simulated payment:** Log a simulated payment installment toward an assigned project.

### 2.2 Freelancer Use Cases
*Connected to: Freelancer*

* **Edit freelancer profile:** Update personal bio, portfolio items, hourly rates, and availability.
* **Select skills and services:** Tag profile with relevant technical skills and service categories.
* **View own ratings:** Check accumulated client reviews and overall rating score.
* **Find open projects:** Discover available work by browsing, searching, and filtering project listings.
* **View project details:** Inspect full project specifications, including budget, deadline, and required skills.
* **Submit proposal:** Send a bid outlining approach, timeline, and proposed cost for an open project.
* **View own proposals:** Track the status (pending, accepted, rejected) of all submitted bids.
* **Withdraw pending proposal:** Retract a submitted bid before the client makes a selection.
* **Start assigned work:** Initiate work execution once a proposal has been accepted by the client.
* **Submit work for approval:** Deliver completed project files or milestones to the client for review.

### 2.3 Administrator Use Cases
*Connected to: Administrator*

* **Manage user accounts:** Create, update, suspend, or deactivate Client, Freelancer, and Manager accounts.
* **Manage skill and service categories:** Add, edit, or organize platform-wide skill tags and service classifications.
* **Manage project records:** View, audit, or modify system project entries when administrative intervention is required.
* **Manage proposal records:** Inspect or moderate submitted proposal entries across the platform.
* **Manage payment records:** Audit and maintain logs of recorded simulated payments.
* **Investigate complaints:** Review evidence, communications, and project logs associated with user-submitted complaints.
* **Resolve complaints:** Issue final rulings, close complaint tickets, and apply necessary account or project actions.

### 2.4 Manager Use Cases
*Connected to: Manager (Read-Only Reporting)*

* **View project report:** Analyze metrics on total, active, completed, and canceled projects.
* **View client activity report:** Review client engagement, project posting frequency, and approval rates.
* **View freelancer activity report:** Track freelancer bidding volume, completion rates, and active engagements.
* **View service demand report:** Identify high-demand skills and popular service categories.
* **View simulated payment report:** Monitor aggregate simulated payment volumes and installment trends.
* **View monthly trends:** Evaluate month-over-month platform growth, user sign-ups, and transaction activity.

---
