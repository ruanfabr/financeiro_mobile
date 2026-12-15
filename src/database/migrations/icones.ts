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
        ('FontAwesome', 'plane', 'avião'),
        ('FontAwesome6', 'face-smile-beam', 'sorriso'),
        ('FontAwesome6', 'scissors', 'tesoura'),
        ('FontAwesome6', 'film', 'filme'),
        ('FontAwesome', 'shopping-cart', 'mercado'),
        ('FontAwesome', 'dollar', 'dinheiro'),
        ('FontAwesome', 'glass', 'taça'),
        ('FontAwesome', 'home', 'casa'),
        ('FontAwesome', 'medkit', 'hospital'),
        ('Ionicons', 'book', 'livro'),
        ('Ionicons', 'game-controller', 'videogame'),
        ('Ionicons', 'barbell', 'esportes'),
        ('Ionicons', 'car', 'carro'),
        ('Ionicons', 'fast-food-sharp', 'comida'),
        ('Ionicons', 'school', 'educação'),
        ('Ionicons', 'shirt-sharp', 'roupas')
        `)
}