import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';
import {available} from './calendar.mjs';

export class Ledger {
 constructor(path){
  this.db=new DatabaseSync(path);
  this.db.exec(`
    PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS runs(uid TEXT,event TEXT,step INTEGER DEFAULT 0,ready INTEGER DEFAULT 0,revision INTEGER DEFAULT 0,PRIMARY KEY(uid,event));
    CREATE TABLE IF NOT EXISTS matches(id TEXT PRIMARY KEY,uid TEXT,event TEXT,step INTEGER,started INTEGER,initial TEXT,result TEXT,ended INTEGER);
    CREATE UNIQUE INDEX IF NOT EXISTS single_match ON matches(uid) WHERE result IS NULL;
    CREATE TABLE IF NOT EXISTS inventory(uid TEXT,event TEXT,card TEXT,earned INTEGER,PRIMARY KEY(uid,event));
    CREATE TABLE IF NOT EXISTS audit(id TEXT,at INTEGER,action TEXT);
  `);
 }
 tx(fn){
  this.db.exec('BEGIN IMMEDIATE');
  try{const value=fn();this.db.exec('COMMIT');return value}
  catch(error){this.db.exec('ROLLBACK');throw error}
 }
 // Called only by the authenticated event service. No cross-player deletion.
 purge(uid){
  return this.tx(()=>{
   this.db.prepare('DELETE FROM audit WHERE id IN (SELECT id FROM matches WHERE uid=?)').run(uid);
   this.db.prepare('DELETE FROM matches WHERE uid=?').run(uid);
   this.db.prepare('DELETE FROM runs WHERE uid=?').run(uid);
   this.db.prepare('DELETE FROM inventory WHERE uid=?').run(uid);
   return true;
  });
 }
 status(uid,e){
  return this.db.prepare('SELECT step,ready,revision FROM runs WHERE uid=? AND event=?').get(uid,e.id)||{step:0,ready:0,revision:0};
 }
 start(uid,e,revision,initial,now){
  return this.tx(()=>{
   const {step,ready,revision:rev}=this.status(uid,e);
   if(!available(e,now)||step>=e.stages.length||ready>now||rev!==revision||initial.enemy!==e.stages[step][1])throw Error('unavailable');
   const id=randomUUID();
   this.db.prepare('INSERT INTO matches VALUES(?,?,?,?,?,?,NULL,NULL)').run(id,uid,e.id,step,now,JSON.stringify(initial));
   this.db.prepare('INSERT OR IGNORE INTO runs(uid,event) VALUES(?,?)').run(uid,e.id);
   this.db.prepare('UPDATE runs SET revision=revision+1 WHERE uid=? AND event=?').run(uid,e.id);
   return id;
  });
 }
 close(id,e,outcome,now){
  return this.tx(()=>{
   const row=this.db.prepare('SELECT * FROM matches WHERE id=? AND event=? AND result IS NULL').get(id,e.id);
   if(!row)return false;
   if(!available(e,now))outcome='expired';
   const win=outcome==='win',loss=['loss','forfeit','disconnect'].includes(outcome);
   this.db.prepare('UPDATE matches SET result=?,ended=? WHERE id=?').run(outcome,now,id);
   const step=row.step+Number(win);
   this.db.prepare('UPDATE runs SET step=?,ready=?,revision=revision+1 WHERE uid=? AND event=?').run(step,loss?now+e.recovery:0,row.uid,e.id);
   if(win&&step===e.stages.length){
    this.db.prepare('INSERT INTO inventory VALUES(?,?,?,?) ON CONFLICT(uid,event) DO NOTHING').run(row.uid,e.id,JSON.stringify({...e.reward,origin:e.id}),now);
    return true;
   }
   return false;
  });
 }
}
