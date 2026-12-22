import { SQLiteDatabase } from "expo-sqlite";


export async function movimentoParcelado(db: SQLiteDatabase){
    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS movimentoParcelado (
            id INTEGER PRIMARY KEY AUTOINCREMENT
            ,valor_total_fatura REAL NOT NULL
            ,quantidade_parcelas INT NOT NULL
        )
        `)
}