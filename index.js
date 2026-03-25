const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const multer = require('multer'); // 1. Importar Multer
const path = require('path');     // 2. Importar Path
require('dotenv').config();

const app = express(); 
app.use(cors()); 
app.use(express.json());

// 3. Configurar Almacenamiento de Archivos
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // Los archivos se guardarán aquí
    },
    filename: (req, file, cb) => {
        // Nombre único: fecha + nombre original
        cb(null, Date.now() + '-' + file.originalname);
    }
});
// Configuración de Multer con límites y filtros
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // Límite de 10MB
    fileFilter: (req, file, cb) => {
        const filetypes = /pdf|doc|docx|jpg|jpeg|png/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error("Error: El archivo debe ser PDF, Word o Imagen"));
    }
});

// 4. Hacer la carpeta 'uploads' accesible públicamente
app.use('/uploads', express.static('uploads'));

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'dereck01',
    database: 'knoflow_db'
});

db.connect((err) => {
    if (err) {
        console.error('Error conectando a la base de datos: ' + err.stack);
        return;
    }
    console.log('✅ Conectado a la base de datos MySQL.');
});

// --- RUTAS ACTUALIZADAS ---

// MODIFICADA: Crear artículo con soporte para archivos
app.post('/api/articulos', upload.single('archivo'), (req, res) => {
    const { titulo, categoria, contenido, extracto, autor } = req.body;
    
    // Si hay un archivo, guardamos su ruta. Si no, queda como null.
    const archivoUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const sql = `
        INSERT INTO articulos (titulo, categoria, contenido, extracto, autor, estatus, adjunto_url, notas_revision, subcategoria) 
        VALUES (?, ?, ?, ?, ?, 'Pendiente', ?,?,?)
    `; 
    db.query(sql, [titulo, categoria, contenido, extracto, autor, archivoUrl, notas_revision, subcategoria], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ mensaje: "Enviado a validación", id: result.insertId, archivo: archivoUrl });
    });
});

// (Tus otras rutas se mantienen igual abajo...)
// ... buscar, voto, pendientes, status, id, login ...

app.get('/api/articulos/buscar', (req, res) => {
    const query = req.query.q;
    const sql = 'SELECT * FROM articulos WHERE (titulo LIKE ? OR categoria LIKE ?) AND estatus = "Publicado"';
    const searchTerm = `%${query}%`;
    db.query(sql, [searchTerm, searchTerm], (err, results) => {
        if (err) return res.status(500).json({ error: 'Error al buscar' });
        res.json(results);
    });
});
// Ruta para votar un artículo
app.get('/api/articulos/pendientes', (req, res) => {
    const sql = "SELECT * FROM articulos WHERE estatus = 'Pendiente' ORDER BY id DESC";
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});
// Ruta para actualizar estatus y agregar notas de revisión
app.put('/api/articulos/:id/status', (req, res) => {
    const { id } = req.params;
    const { nuevoEstatus, notas_revision } = req.body;

    const sql = "UPDATE articulos SET estatus = ?, notas_revision = ? WHERE id = ?";

    db.query(sql, [nuevoEstatus, notas_revision, id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ mensaje: `Artículo ${nuevoEstatus}` });
    });
});
// Obtener artículos propios del autor
app.get('/api/articulos/mis-aportaciones/:autor', (req, res) => {
    const { autor } = req.params;
    const sql = "SELECT id, titulo, estatus, notas_revision FROM articulos WHERE autor = ? ORDER BY id DESC LIMIT 5";
    
    db.query(sql, [autor], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(result);
    });
});
// Obtener artículo por ID (incluyendo URL del archivo si existe)
app.get('/api/articulos/:id', (req, res) => {
    const { id } = req.params;
    const sql = "SELECT * FROM articulos WHERE id = ?";
    db.query(sql, [id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ mensaje: "No encontrado" });
        res.json(results[0]);
    });
});
// Ruta de login (verificar usuario y contraseña)
app.post('/api/login', (req, res) => {
    const { numero_empleado, password } = req.body;
    
    // 1. Buscamos al usuario solo por su ID
    const sql = "SELECT * FROM usuarios WHERE numero_empleado = ?";
    
    db.query(sql, [numero_empleado], async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (results.length > 0) {
            const usuario = results[0];
            
            // 2. Comparamos la contraseña ingresada con el hash de la BD
            const coinciden = await bcrypt.compare(password, usuario.password);
            
            if (coinciden) {
                // Si coinciden, enviamos los datos (sin la contraseña por seguridad)
                const { password, ...datosPublicos } = usuario;
                res.json({ success: true, usuario: datosPublicos });
            } else {
                // Contraseña mal
                res.status(401).json({ success: false, mensaje: "Contraseña incorrecta" });
            }
        } else {
            // Usuario no existe
            res.status(401).json({ success: false, mensaje: "Número de empleado no encontrado" });
        }
    });
});

const bcrypt = require('bcrypt');

// Ruta para dar de alta nuevos usuarios (Solo accesible por Admin)
app.post('/api/usuarios/registro', async (req, res) => {
    const { nombre, numero_empleado, password, rol } = req.body;

    // 1. Verificación básica de campos
    if (!nombre || !numero_empleado || !password || !rol) {
        return res.status(400).json({ error: "Todos los campos son obligatorios" });
    }

    try {
        // 2. Encriptar la contraseña antes de guardar
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // 3. Insertar en la base de datos
        const sql = "INSERT INTO usuarios (nombre, numero_empleado, password, rol) VALUES (?, ?, ?, ?)";
        
        db.query(sql, [nombre, numero_empleado, hashedPassword, rol], (err, result) => {
            if (err) {
                // Si el numero_empleado ya existe (columna UNIQUE en la BD)
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ error: "El número de empleado ya está registrado" });
                }
                return res.status(500).json({ error: err.message });
            }
            res.status(201).json({ message: "Usuario creado correctamente", id: result.insertId });
        });
    } catch (error) {
        res.status(500).json({ error: "Error interno del servidor" });
    }
});
// Ruta para obtener la lista de usuarios (Solo accesible por Admin)
app.get('/api/usuarios', (req, res) => {
    // Asegúrate de incluir numero_empleado en el SELECT
    const sql = "SELECT id, nombre, numero_empleado, rol FROM usuarios ORDER BY nombre ASC";
    
    db.query(sql, (err, result) => {
        if (err) {
            console.error("Error al obtener usuarios:", err);
            return res.status(500).json(err);
        }
        // Enviamos el array de usuarios directamente
        res.json(result);
    });
});
// Ruta para eliminar un usuario por ID (Solo accesible por Admin)
app.delete('/api/usuarios/:id', (req, res) => {
    const { id } = req.params;
    const sql = "DELETE FROM usuarios WHERE id = ?";
    
    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error("Error al eliminar usuario:", err);
            return res.status(500).json({ error: err.message });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ mensaje: "Usuario no encontrado" });
        }
        res.json({ message: "Usuario eliminado correctamente" });
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en el puerto ${PORT}`);
});