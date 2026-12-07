// SQLite via Node's built-in node:sqlite (Node 22.5+). Swap for PostgreSQL later; keep these tables.
import {DatabaseSync} from 'node:sqlite'
import {mkdirSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const dir=path.join(path.dirname(fileURLToPath(import.meta.url)),'data');mkdirSync(dir,{recursive:true})
export const db=new DatabaseSync(process.env.DB_FILE||path.join(dir,'app.db'))
db.exec(`PRAGMA journal_mode=WAL;PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,email TEXT UNIQUE NOT NULL,name TEXT,company TEXT,role TEXT DEFAULT 'member',pw TEXT NOT NULL,created TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS projects(id INTEGER PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id),name TEXT,brief TEXT DEFAULT '{}',created TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS suppliers(id INTEGER PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id),project_id INTEGER,name TEXT NOT NULL,category TEXT,product TEXT,city TEXT,state TEXT,website TEXT,phone TEXT,email TEXT,source TEXT NOT NULL,status TEXT NOT NULL,evidence TEXT,verified_at TEXT,created TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS enquiries(id INTEGER PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id),supplier_id INTEGER NOT NULL REFERENCES suppliers(id),body TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'draft',delivery TEXT,created TEXT DEFAULT CURRENT_TIMESTAMP,approved_at TEXT);
CREATE TABLE IF NOT EXISTS optouts(email TEXT PRIMARY KEY,created TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY,user_id INTEGER,action TEXT,detail TEXT,at TEXT DEFAULT CURRENT_TIMESTAMP);`)
export const audit=(uid,action,detail)=>db.prepare('INSERT INTO audit(user_id,action,detail) VALUES(?,?,?)').run(uid??null,action,String(detail||'').slice(0,300))
