# Blog Market 📝

A full-stack blogging platform where users can register, write posts with images and categories, search posts, and comment.

## Features
- User registration, login and authentication (JWT + bcrypt)
- Create, edit and delete blog posts (only the owner can edit/delete)
- Cover image upload and post categories
- Search posts by title or category
- Comment section (add and delete your own comments)
- Profile page (update details, delete account)
- RESTful APIs with MongoDB database integration

## Tech Stack
- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express.js
- Database: MongoDB Atlas (Mongoose)
- Auth: JSON Web Tokens, bcryptjs

## API Endpoints
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Login |
| GET | /api/posts?search= | Get all posts / search |
| GET | /api/posts/:id | Get one post |
| POST | /api/posts | Create post (auth) |
| PUT | /api/posts/:id | Edit post (owner) |
| DELETE | /api/posts/:id | Delete post (owner) |
| GET | /api/posts/:id/comments | Get comments |
| POST | /api/posts/:id/comments | Add comment (auth) |
| DELETE | /api/posts/comment/:cid | Delete comment (owner) |
| GET/PUT/DELETE | /api/users/me | Profile (auth) |

## How to Run Locally
1. Clone the repo
   ```
   git clone https://github.com/YOUR_USERNAME/blog-platform.git
   cd blog-platform
   ```
2. Install packages
   ```
   npm install
   ```
3. Create a `.env` file (copy `.env.example`) and add your MongoDB Atlas connection string and a secret
4. Start the server
   ```
   node server.js
   ```
5. Open http://localhost:5000

## Screenshots
![Home](screenshots/home.png)
![Post](screenshots/post.png)
![Profile](screenshots/profile.png)

## Author
Golda Stephe G S