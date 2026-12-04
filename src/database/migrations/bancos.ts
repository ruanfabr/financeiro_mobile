import { SQLiteDatabase } from "expo-sqlite";



export async function bancos(db: SQLiteDatabase) {

    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS bancos (
        id INTEGER PRIMARY KEY
        ,nome_cartao TEXT NOT NULL
        ,dt_fechamentoFatura DATETIME
        ,dt_vencimentoFatura DATETIME
        )
        `)
}