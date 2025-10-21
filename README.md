# Found bugs in the original code, by manual tests and debugging with VSCode debugger:

1.  
`src/routes/auth.ts`, line 35  
`JWT_SECERT` should be `JWT_SECRET`

2.  
`src/routes/profile.ts`, line 9  
`user_id` should be `id`

## What I did:

- Changed username to email in the model
- Implemented functional requirements
- Added unit tests
- Implemented non-functional improvements: domain-driven design and microservices principles for easy scalability and maintainability
- Dockerized the