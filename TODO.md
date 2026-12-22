# TODO

## Task: `node index.js` terminal pe run nahi ho raha

- [ ] Confirm correct folder (ecommerce-backend) se `node index.js` run ho raha hai
- [ ] Run-time error ka actual terminal output check karna (missing env, DB failure, path issue)
- [ ] `.env` file exist hai ya nahi + required variables (DB_HOST/DB_USER/DB_PASSWORD/DB_NAME, ADMIN_USER/ADMIN_PASS, JWT_SECRET, PORT) check
- [ ] MySQL running hai aur DB cred correct hain (db.js me process.exit(1) DB fail pe server band karta hai)
- [ ] अगर ripgrep tool issue continue hota hai, manual file checks using read_file for remaining entry points
- [ ] If needed: add `npm start` script + better error logs
- [ ] Final test: browser `http://localhost:5000/` ya API endpoints

