import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
export function quizDB(){
 const sqlite=new DatabaseSync(':memory:');sqlite.exec('PRAGMA foreign_keys=ON');
 for(const file of ['schema.sql','0001_avatars.sql','0002_api_limits.sql'])sqlite.exec(readFileSync(new URL('../../tarsas/kozos-kviz/'+file,import.meta.url),'utf8'));
 return {sqlite,prepare(sql){const stmt=sqlite.prepare(sql);return {bind(...values){return {run:async()=>stmt.run(...values),first:async()=>stmt.get(...values)||null,all:async()=>({results:stmt.all(...values)})};}};},async batch(statements){sqlite.exec('BEGIN');try{const results=[];for(const statement of statements)results.push(await statement.run());sqlite.exec('COMMIT');return results;}catch(error){sqlite.exec('ROLLBACK');throw error;}}};
}
