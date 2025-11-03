INITIAL PROMPT

Create a Task management service that allows Employees to manage their tasks. All employees can view/filter all open tasks but only users can manage their tasks i.e. create  and update task status. Additionally, an employee's manager can manage their own tasks but also also manage a direct report's task i.e. create a task assigned to a report, and update a reports task's status. @AGENTS.MD 

FOLLOW-UP PROMPT
Create new API functionality that allows an employee to reassign a task to another employee. The task must be accessible to the person performing  using the authorization rules of updateTaskStatus API. Secondarily, the person being reassigned to can only be by the following rules.
If requester is a Manager, they can only reassign to another employee who is their direct reports
If the requester is not a Manager, they can reassign to their peer reports i.e. other employees reporting to the same manager as themselves @AGENTS.MD 