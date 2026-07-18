# How A Junior Should Review This Project

Review in this order:
1. Understand the intended behavior
2. Trace where data enters the system
3. Find where validation happens
4. Find where authorization happens
5. Look for business rules hiding in UI or route files
6. Check whether tests match the highest-risk behaviors

Common junior-review misses:
- focusing on style before architecture
- missing duplicated business logic
- trusting UI permission checks without server enforcement
- ignoring change cost for future features
