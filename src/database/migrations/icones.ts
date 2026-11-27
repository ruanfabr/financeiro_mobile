import { SQLiteDatabase } from "expo-sqlite";




export async function icones(db: SQLiteDatabase) {

    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS
        icones (
            id INTEGER PRIMARY KEY
            ,grupo_icone TEXT NOT NULL
            ,nome_icone TEXT NOT NULL
        )
        `)
    
    await db.execAsync(`
        INSERT INTO icones
        (grupo_icone, nome_icone)
        values
        ('FontAwesome6', 'dice-three'),
        ('FontAwesome6', 'bong'),
        ('FontAwesome6', 'paw'),
        ('FontAwesome6', 'motorcycle'),
        ('FontAwesome6', 'people-group'),
        ('FontAwesome', 'plane'),
        ('FontAwesome', 'shopping-cart'),
        ('Ionicons', 'book'),
        ('Ionicons', 'game-controller'),
        ('Ionicons', 'barbell'),
        ('Ionicons', 'car'),
        ('Ionicons', 'fast-food-sharp'),
        ('Ionicons', 'school'),
        ('Ionicons', 'shirt-sharp')
        `)
}