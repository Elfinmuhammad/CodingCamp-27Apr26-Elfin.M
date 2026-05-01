# Requirements Document

## Introduction

The Expense & Budget Visualizer is a client-side web application that allows users to track personal expenses by category, view a running total balance, and visualize spending distribution through a pie chart. The app runs entirely in the browser with no backend server, persists data using the browser's Local Storage API, and is built with plain HTML, CSS, and Vanilla JavaScript. It can be used as a standalone web page or packaged as a browser extension.

## Glossary

- **App**: The Expense & Budget Visualizer web application.
- **Transaction**: A single expense entry consisting of an item name, a monetary amount, and a category.
- **Category**: One of three predefined spending labels — Food, Transport, or Fun.
- **Transaction_List**: The scrollable UI component that displays all recorded transactions.
- **Input_Form**: The UI form component used to enter and submit new transactions.
- **Balance_Display**: The UI component at the top of the page that shows the current total of all transaction amounts.
- **Pie_Chart**: The visual chart component that shows the proportional spending breakdown by category.
- **Local_Storage**: The browser's built-in `localStorage` API used for client-side data persistence.
- **Validator**: The client-side logic responsible for checking that form inputs meet required conditions before submission.

---

## Requirements

### Requirement 1: Transaction Input Form

**User Story:** As a user, I want to fill in a form with an item name, amount, and category so that I can record a new expense transaction.

#### Acceptance Criteria

1. THE Input_Form SHALL provide a text field for the item name, a numeric field for the amount, and a dropdown selector for the category containing exactly the options: Food, Transport, and Fun.
2. WHEN the user submits the Input_Form with all fields filled and a valid positive numeric amount, THE App SHALL add the transaction to the Transaction_List.
3. WHEN the user submits the Input_Form, THE Validator SHALL verify that the item name field is not empty, the amount field contains a positive number, and a category has been selected.
4. IF the Validator detects that any required field is empty or the amount is not a positive number, THEN THE Input_Form SHALL display an inline error message identifying the invalid field and SHALL NOT add the transaction.
5. WHEN a transaction is successfully added, THE Input_Form SHALL reset all fields to their default empty or placeholder state.

---

### Requirement 2: Transaction List

**User Story:** As a user, I want to see a scrollable list of all my recorded transactions so that I can review my spending history.

#### Acceptance Criteria

1. THE Transaction_List SHALL display each transaction as a row showing the item name, the amount formatted as a currency value, and the category label.
2. WHILE the number of transactions exceeds the visible area of the Transaction_List container, THE Transaction_List SHALL remain scrollable to allow access to all entries.
3. THE Transaction_List SHALL display transactions in the order they were added, with the most recently added transaction appearing at the top.
4. WHEN the user activates the delete control on a transaction row, THE App SHALL remove that transaction from the Transaction_List and from Local_Storage.
5. WHEN the Transaction_List contains no transactions, THE App SHALL display a placeholder message indicating that no transactions have been recorded.

---

### Requirement 3: Total Balance Display

**User Story:** As a user, I want to see my total spending balance prominently at the top of the page so that I always know how much I have spent in total.

#### Acceptance Criteria

1. THE Balance_Display SHALL show the sum of all transaction amounts formatted as a currency value.
2. WHEN a transaction is added to the Transaction_List, THE Balance_Display SHALL update to reflect the new total without requiring a page reload.
3. WHEN a transaction is deleted from the Transaction_List, THE Balance_Display SHALL update to reflect the reduced total without requiring a page reload.
4. WHEN the Transaction_List contains no transactions, THE Balance_Display SHALL show a value of zero formatted as a currency value.

---

### Requirement 4: Spending Distribution Pie Chart

**User Story:** As a user, I want to see a pie chart of my spending by category so that I can understand where my money is going at a glance.

#### Acceptance Criteria

1. THE Pie_Chart SHALL render a pie chart that divides total spending into segments corresponding to each category that has at least one transaction.
2. WHEN a transaction is added or deleted, THE Pie_Chart SHALL update automatically to reflect the current spending distribution without requiring a page reload.
3. THE Pie_Chart SHALL display a distinct color for each category segment and include a legend or labels identifying each category.
4. WHEN all transactions are deleted and no spending data exists, THE Pie_Chart SHALL display a placeholder or empty state indicating there is no data to visualize.
5. THE App SHALL render the Pie_Chart using Chart.js loaded from a CDN, requiring no local installation or build step.

---

### Requirement 5: Data Persistence

**User Story:** As a user, I want my transactions to be saved automatically so that my data is still available when I close and reopen the browser tab.

#### Acceptance Criteria

1. WHEN a transaction is added, THE App SHALL serialize the current transaction list and write it to Local_Storage.
2. WHEN a transaction is deleted, THE App SHALL serialize the updated transaction list and write it to Local_Storage.
3. WHEN the App initializes on page load, THE App SHALL read the transaction list from Local_Storage and restore all previously saved transactions to the Transaction_List, Balance_Display, and Pie_Chart.
4. IF Local_Storage contains no previously saved data on page load, THEN THE App SHALL initialize with an empty transaction list.

---

### Requirement 6: File and Code Structure

**User Story:** As a developer, I want the project to follow a clean, minimal file structure so that the codebase is easy to read and maintain.

#### Acceptance Criteria

1. THE App SHALL be structured with exactly one HTML file at the project root, exactly one CSS file inside a `css/` directory, and exactly one JavaScript file inside a `js/` directory.
2. THE App SHALL require no build tools, package managers, backend server, or test framework to run.
3. THE App SHALL function correctly in the current stable versions of Chrome, Firefox, Edge, and Safari without polyfills or transpilation.
4. THE App SHALL load and render completely within 2 seconds on a standard broadband connection, excluding external CDN resource load time.

---

### Requirement 7: Responsive and Accessible UI

**User Story:** As a user, I want the interface to be visually clear and usable on different screen sizes so that I can use the app comfortably on desktop or mobile.

#### Acceptance Criteria

1. THE App SHALL apply a consistent visual hierarchy with clearly distinguishable headings, form labels, input fields, and action buttons.
2. THE App SHALL use a layout that remains readable and functional on viewport widths from 320px to 1920px.
3. THE Input_Form SHALL associate each input field with a visible label element so that the form is navigable by keyboard and compatible with screen readers.
4. WHEN the user interacts with any interactive element (button, input, dropdown), THE App SHALL provide a visible focus indicator.
