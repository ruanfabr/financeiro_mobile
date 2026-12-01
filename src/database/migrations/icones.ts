import { SQLiteDatabase } from "expo-sqlite";




export async function icones(db: SQLiteDatabase) {

    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS
        icones (
            id INTEGER PRIMARY KEY
            ,grupo_icone TEXT NOT NULL
            ,import_name TEXT NOT NULL
            ,nome_icone TEXT NOT NULL
        )
        `)
    
    await db.execAsync(`
        INSERT INTO icones
        (grupo_icone, import_name, nome_icone)
        values
        ('FontAwesome6', 'dice-three', 'dado'),
        ('FontAwesome6', 'bong', 'bong'),
        ('FontAwesome6', 'paw', 'pata'),
        ('FontAwesome6', 'motorcycle', 'moto'),
        ('FontAwesome6', 'people-group', 'pessoas'),
        ('FontAwesome', 'plane', 'avião'),
        ('FontAwesome', 'shopping-cart', 'mercado'),
        ('Ionicons', 'book', 'livro'),
        ('Ionicons', 'game-controller', 'videogame'),
        ('Ionicons', 'barbell', 'barbearia'),
        ('Ionicons', 'car', 'carro'),
        ('Ionicons', 'fast-food-sharp', 'comida'),
        ('Ionicons', 'school', 'educação'),
        ('Ionicons', 'shirt-sharp', 'roupas')
        `)
}