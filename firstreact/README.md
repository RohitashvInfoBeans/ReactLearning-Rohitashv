# Employee Hub

Employee Hub is a small employee management dashboard built with React. It uses [DummyJSON](https://dummyjson.com/docs/users) to load employee details and simulate adding a new employee.

The project is useful for trying out Redux Toolkit, API calls, routing, and working with data in a table.

## What the dashboard does

- Lists employees with search, column filters, sorting, and pagination.
- Refreshes the list every minute while the employee page is open.
- Provides a separate form for adding an employee.
- Shows loading and error messages for API requests.
- Works on desktop and smaller screens.

The app uses React, Redux Toolkit, React Router, JavaScript, and CSS.

## Run locally

Requires Node.js and npm. From the project directory:

```sh
npm install
npm start
```

Open http://localhost:3000. Use `npm test -- --watchAll=false` to run tests and `npm run build` for a production build.

Screenshots: [Employee listing](./employee-list.png) | [Add employee](./add-employee.png).

## How it works

- `/employees` loads the directory; `/employees/add` contains the add form.
- The Redux store keeps server records, session-only added records, GET and POST request states, and the last successful refresh time. Async thunks call a small fetch-based service.
- The listing requests all DummyJSON users (`limit=0`) on mount and every 60 seconds. Its effect clears the timer and aborts an in-flight GET on unmount. It skips a tick if the preceding request is still in flight, and the reducer ignores stale responses.
- The root does not use React Strict Mode, which intentionally remounts effects in development and would otherwise issue an extra initial GET.
- Search, per-column filters, sorting, and pagination live in the listing component because they are local UI state. They remain intact when polling updates the records. The table supports horizontal scrolling on narrow screens.
- DummyJSON records display illustrative Indian names, matching `example.com` emails, and masked `+91` phone numbers chosen consistently by employee ID. Other details and the original API records in Redux are unchanged; search, filters and sorting use the displayed values. Employees added through the form retain their entered details.
- DummyJSON simulates creation: added records remain in Redux during the current app session and survive polling and route changes, but disappear on a full reload. DummyJSON may return the same simulated ID for multiple creations.

For large datasets, move search, column filters, sorting and pagination to a server API, fetching only the requested page. Debounce search, cancel stale requests, and use stable server-side ordering and indexed queries (or cursor pagination) rather than loading 100,000 records into the browser. DummyJSON's API has limited filtering capabilities, so that approach would require an appropriate backend.
