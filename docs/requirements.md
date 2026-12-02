# NeuralHire requirements

## Purpose and scope

NeuralHire helps clients find freelancers for AI projects. A client posts a project and chooses a freelancer. For example, a client can hire someone to build a tool that sorts photos into groups. The freelancer builds the tool outside NeuralHire. Both can use NeuralHire to track the work and review each other when it is done. Payments are for practice only. No real money is transferred the first version.

## Technology stack

- **Web pages.** HTML, CSS and Bootstrap provide the layout. EJS displays project data on each page, and browser JavaScript handles interactions.
- **Server.** Node.js and Express handle requests such as posting a project or accepting a proposal.
- **Database.** Microsoft SQL Server stores the data. The server uses the `mssql` driver to run T-SQL queries.
- **Sign-in.** Express sessions keep users signed in. bcrypt hashes passwords.
- **Team tools.** VS Code is the code editor. Git tracks changes, and GitHub holds the shared repository.

## User roles and permissions

- **Client.** Manage their own organization profile and projects, review proposals for those projects, select a       freelancer, approve delivered work, record simulated payments, review the freelancer and track their own complaints.

- **Freelancer.** Manage their own profile, skills and services, find projects, submit or withdraw their own pending proposals, update their assigned work, view their payment records, review the client and track their own complaints.

- **Administrator.** Manage accounts, skill and service categories, projects, proposals and payment records. Investigate and resolve complaints.

- **Manager.** View project, client, freelancer, service and payment reports, including monthly trends. The proposed access level is read-only.

## Core functional requirements

### FR-01 · Accounts

Clients and freelancers can register, sign in and sign out. Each role sees its dashboard. Duplicate emails are rejected. Administrator and manager accounts are created through a controlled process.

### FR-02 · Profiles and catalogue

Clients can maintain organization details and view project history. Freelancers can maintain a biography and experience, select multiple skills and services from the catalogue and view ratings. Administrators maintain the catalogue.

### FR-03 · Projects

A client can publish multiple projects. Each project has a title, description, positive budget, deadline, service category, requirements and required skills. Clients can edit their eligible projects. Freelancers can browse, search and filter open projects.

### FR-04 · Proposals

A freelancer can submit a proposal with a price for an open project, view it and withdraw it while pending. The project owner can review, accept or reject pending proposals.

### FR-05 · Assignment and delivery

Accepting a proposal creates an assignment and closes bidding. The selected freelancer can start and submit work. The project owner can approve the submission.

### FR-06 · Payments

Clients can record simulated instalments against an assignment. Both participants can see the agreed amount, confirmed payments and remaining balance. Reject non-positive amounts, duplicate references and payments exceeding the balance.

### FR-07 · Reviews

After completion, each participant can review the other once per assignment using a whole-number rating from 1 to 5.

### FR-08 · Complaints

Clients and freelancers can submit and view their own complaints. Administrators can move a complaint from Open to In Review to Resolved.

### FR-09 · Administration

Administrators can access account and marketplace management screens. The server checks administrator permission before applying changes.

### FR-10 · Reports

Managers can view project counts, freelancer and client activity, service demand, confirmed payment totals and monthly trends calculated from stored records. Payment totals represent simulated payments between participants.

**Optional features** include email notifications, live chat and advanced charts. The core reporting requirement can be met with tables.

## Project lifecycle

- **New project form → Open.** Client publishes a valid project.
- **Open → Assigned.** Project owner accepts one pending proposal.
- **Open → Cancelled.** Project owner cancels before assignment.
- **Assigned → In progress.** Selected freelancer starts work.
- **In progress → Submitted for review.** Selected freelancer submits work.
- **Submitted for review → Completed.** Project owner approves the work.

The system checks both the actor and the current state before each change. Payment balance is tracked independently of delivery status.

## Non-functional requirements

- **Access control.** A client who tries to edit another client's project receives an access-denied response. The stored project stays intact.

- **Credential and data protection.** Passwords are stored as hashes. Database queries that use form values are parameterized. Signing out ends access to protected pages.

- **Data integrity.** If two acceptance requests arrive together, only one can create an assignment. The project status and proposal outcomes are saved together.

- **Usability.** Each form labels its required fields. Entering a zero budget produces a clear message beside the field and preserves the other valid entries.

- **Maintainability.** Feature folders group related code. A developer can locate the assignment rule in the service layer and its SQL queries in the repository.


## Project constraints

- **Architecture.** Build one web application and group code by feature. Use MVC for pages and request handling, and a service layer for rules such as who can accept a proposal.
- **Database access.** The application needs a working connection to SQL Server. Each developer needs access to a database instance to test their work.
- **Permissions.** The server must check the user’s role and ownership before allowing an action. For example, only the client who owns a project can select its freelancer.


## Use cases as user stories

### UC-01 · Register an account

- As a client, I want to create an account so that I can post projects.
- As a freelancer, I want to create an account so that I can apply for projects.

### UC-02 · Publish a project

- As a client, I want to post a project with a description, budget, deadline and required skills so that freelancers can decide whether to apply.

### UC-03 · Apply for a project

- As a freelancer, I want to submit a proposal with my price so that the client can consider me for the project.

### UC-04 · Select a freelancer

- As a client, I want to compare proposals and accept one so that I can choose a freelancer for my project.

### UC-05 · Deliver and approve work

- As a freelancer, I want to submit my finished work so that the client can review it.
- As a client, I want to approve the submitted work so that I can mark the project as complete.

### UC-06 · Record a simulated payment

- As a client, I want to record each simulated payment so that I can see how much I still owe.
- As a freelancer, I want to see the payments recorded for my work so that I can check the remaining balance.

### UC-07 · Rate and review each other

- As a client, I want to rate the freelancer from 1 to 5 and write a review after the project is complete so that I can give feedback on their work.
- As a freelancer, I want to rate and review the client after the project is complete so that I can share my experience working with them.

### UC-08 · Report and resolve a complaint

- As a client, I want to report a problem and track my complaint so that I know when it has been resolved.
- As a freelancer, I want to report a problem with my assignment so that an administrator can look into it.
- As an administrator, I want to investigate complaints and update their status so that the person who reported the problem can follow its progress.

### UC-09 · View monthly reports

- As a manager, I want to see how many projects were posted, how active clients and freelancers were, and which services were in demand so that I can understand how people use NeuralHire.
- As a manager, I want to see the total simulated payments recorded each month so that I can compare payment activity over time.


## Team decisions to verify

The workflow above follows the roadmap's proposed rules of one proposal per freelancer per project, one selected freelancer per project and cancellation while Open. Check these against the team's assumptions document. That document should also specify whether a withdrawn proposal can be resubmitted and when the client can begin recording instalments.
