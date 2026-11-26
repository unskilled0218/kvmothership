# Plan review

[Health dashboard](#health-dashboard)

## Health dashboard

PR 95, architecture 100, debt 100, tests 95; weighted score 98. A DNS precheck followed by independent resolution would not bind the connection to the inspected address. Pin the resolved private IP for each connection. Prevent console origins from mutating dashboard records and close active proxy connections when their destination changes.
