import { SQLiteDatabase } from "expo-sqlite";



export async function cartoes(db: SQLiteDatabase) {

    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS cartoes (
        id INTEGER PRIMARY KEY
        ,nome_cartao TEXT NOT NULL
        ,dt_fechamentoFatura DATETIME
        ,dt_vencimentoFatura DATETIME
        )
        `)
}