//=======[ Settings, Imports & Data ]==========================================

var PORT    = 3000;  // definimos el puerto del back end.

var express = require('express'); // importamos la librería de express
var app     = express();          // instanciamos 
var db_connection   = require('./mysql-connector');  // buscamos el archivo para conectarnos a la bbdd

// la conexión a la bbdd queda de forma persistente --> no es una buena práctica.

// Middleware: to parse application/json
app.use(express.json()); 
// Middleware: to serve static files
app.use(express.static('/home/node/app/static/'));

//=======[ Main module code ]==================================================//

// ----------------- [ ENDPOINT PARA CONSULTAR LOS DISPOSITIVOS ] ----------- //

/*
URL: http://localhost:8000/devices
MÉTODO: GET
Descripción: Devuelve un JSON con todos los dispositivos y sus estados.
*/
app.get('/devices/',(req, res_get, next)=>
{
    const select_query = "SELECT * FROM Devices"
    db_connection.query(select_query,(err,res_query,fields)=>
        {
            if(err==null)
            {
                console.log("La consulta fue exitosa");
                res_get.status(200).send(res_query);
            }
            else
            {
               console.log("algo salió mal");
               res_get.status(500).send({"error":err.message})
            }
        }
    )
});

// ----------------- [ ENDPOINT PARA AGREGAR UN DISPOSITIVO NUEVO ] ----------- //

/*
[ URL ]: http://localhost:8000/devices
[ MÉTODO ]: POST
[ BODY ]: Deben llegar los parámetros: name,description,state y type.
[ Description ]: Hace un INSERT en la bbdd con esos parámetros.
[ Validaciones ]:
1. Se verifican que los campos no sean nulos. 
2. Antes de hacer el insert se valida que el tipo solo sea 0 o 1.
3. Si es de tipo 0, solo puede tener los estados 0 o 1 (booleanos, porque son ON-OFF).
4. Si es de tipo 1, solo puede tomar los estados de 0 a 4 (selector).

*/

app.post('/devices/',(req_new_dev,res_new_dev,next)=>
{
    // Recuperamos lo que llega en el body
    const { name, description, state, type } = req_new_dev.body;

    console.log("llegaron estos valores",name,description,state,type);

    // Verificamos que ninguno de sus campos sea nulo o indefinido.

    if(name == null)
    {
        console.log("el campo name es nulo o indefiniodo");
        return res_new_dev.status(400).json({"mensaje":"campo name es nulo o indefinido"});
    }
    if(description == null)
    {
        console.log("el campo description es nulo o indefiniodo");
        return res_new_dev.status(400).json({"mensaje":"campo description es nulo o indefinido"});
    }
    if(state == null)
    {
        console.log("el campo state es nulo o indefiniodo");
        return res_new_dev.status(400).json({"mensaje":"campo state es nulo o indefinido"});
    }
    if(type == null)
    {
        console.log("el campo type es nulo o indefiniodo");
        return res_new_dev.status(400).json({"mensaje":"campo type es nulo o indefinido"});
    }

    // Verificamos que los estados sean acordes a los tipos de cada uno.
    if(type != 0 && type != 1)
    {
        console.log("el tipo ingresado no existe");
        return res_new_dev.status(400).json({"mensaje error":"el tipo ingresado no existe"});
        
    }
    
    if(type==0)
    {
        if(state!=0 && state !=1)
        {
            console.log("El estado es inválido, solo puede ser: 0 o 1 ");
            return res_new_dev.status(400).json({"mensaje error":"el estado no corresponde al tipo 0"});
        }
    }
    if(type==1)
    {
        if(state<0 || state >4)
        {
            console.log("El estado es inválido, solo puede ser: 0,1,2,3 o 4");
            return res_new_dev.status(400).json({"mensaje error":"el estado no corresponde al tipo 1"});
        }
    }

    // asumimos que el dispositivo no existe en la bbdd, por lo que procedemos a hacer el insert directamente.
    const sql_insert_new_dev = "INSERT INTO Devices (name,description,state,type) VALUES (?,?,?,?);"

    db_connection.query(sql_insert_new_dev,[name,description,state,type],(err_insert,res_insert,fields)=>
    {
        if(err_insert==null)
        {
            console.log("se creó un nuevo dispositivo en la bbdd");
            return res_new_dev.status(200).json({"mensaje":"dispositivo creado correctamente en la bbdd"});
        }
        else
        {
            console.log("error al consultar a la bbdd");
            return res_new_dev.status(500).json({"mensaje error":"error al consultar a la bbdd"});
        }
    })

})

// ----------------- [ ENDPOINT PARA ELIMINAR UN DISPOSITIVO NUEVO ] ----------- //

/*
[ URL ]: http://localhost:8000/devices/:id
[ MÉTODO ]: DELETE
[ Description ]: Elimina un dispositivo según el id que llegue en la URL.
[ Validaciones ]: 
1. Se verifica que el id exista en la bbdd antes de hacer el DELETE.
*/


app.delete('/devices/:id',(req_delete,res_delete,next)=>
{
    // extraido el id que viene en la URL /:id.
    const id = req_delete.params.id;

    // verifico si el id existe en esa bbdd.
    const sql_verify_id = "SELECT * FROM Devices WHERE id = ?";
    const sql_delete_id = "DELETE FROM Devices WHERE id = ?"

    db_connection.query(sql_verify_id,[id],(err_verify,res_verify,fields)=>
    {
        // verifico que la consulta sea existosa
        if(err_verify!=null)
        {
            console.log("error al consultar a la bbdd");
            return res_delete.status(500).json({"mensaje":"error al consultar la bbdd"});
        }
        if(res_verify.length == 0)
        {
            console.log("el dispositivo con ese id no existe");
            return res_delete.status(400).json({"mensaje":"no existe ningún dispositivo con ese id"});
        }

        // como el id en este punto ya existe, hacemos el delete.
        db_connection.query(sql_delete_id,[id],(sql_delete_err,sql_delete_result,fields)=>
        {
            if(sql_delete_err==null)
            {
                console.log("dispositivo eliminado correctamente");
                return res_delete.status(200).json({"mensaje":"dispositivo eliminado correctamente"});
            }
            else
            {
                console.log("error al eliminar el dispositivo");
                return res_delete.status(500).json({"mensaje":"error interno al eliminar el dispositivo"});
            }
        })
    })

})

// ----------------- [ ENDPOINT PARA ACTUALIZAR UN DISPOSITIVO EXISTENTE ] ----------- //

/*

[ URL ]: http://localhost:8000/devices/:id
[ MÉTODO ]: POST
[ BODY ]: Tienen que venir los campos state y type
[ Description ]: Actualiza el estado de un dispositivo dependiendo su tipo.
[ Validaciones ]: 
1. Se verifican que los campos no sean nulos. 
2. Antes de hacer el insert se valida que el tipo solo sea 0 o 1.
3. Si es de tipo 0, solo puede tener los estados 0 o 1 (booleanos, porque son ON-OFF).
4. Si es de tipo 1, solo puede tomar los estados de 0 a 4 (selector).

*/

app.post('/devices/:id',(req_post,res_post,next)=>
{
    // extraemos el id del dispositivo que viene en la URL.
    const id = req_post.params.id;
    // extraemos el state que viene en el post
    const { state , type } = req_post.body;

    //------ VERIFICACIONES -------//
    // 1. Verificamos que state y type no sean indefinidos ni nulos.
    if(state == null)
    {
        return res_post.status(400).send({error:'Falta el campo state en el body'});
    }
    if(type == null)
    {
        return res_post.status(400).send({error:'Falta el campo type en el body'});
    }

    // 2. Verificamos que el tipo solamente sea 0 o 1.
    if(type != 0 && type !=1)
    {
        console.log("Se ingresó un tipo que no es 0 ni 1",type);
        return res_post.status(400).json({"mensaje":"Se ingresó un tipo inexistente"});
    }

    // 3. Verificamos que si es de tipo 0, que el status sea solo 0 o 1 (ON-OFF).
    if(type == 0)
    {
        if(state != 0 && state != 1 )
        {
            console.log("Si es de typo 0, el state solo puede ser 0 o 1");
            return res_post.status(400).json({"mensaje":"Si es de tipo 0, el state solo puede ser 0 o 1"});
        }
    }
    // 4. Verificamos que si es de tipo 1, que el status vaya de 0 a 4 (0-1-2-3-4).
    if(type == 1)
    {
        if(state < 0 || state >4)
        {
            console.log("El estado no puede estar fuera del rango 0-4:",state);
            return res_post.status(400).json({"mensaje":"Se ingresó un estado erróneo para este tipo"});
        }
    }

    // 5. Verificamos si el dispositivo existe en la bbdd con el id que llega en la url.

    const select_query = "SELECT state FROM Devices WHERE id = ?";

    db_connection.query(select_query,[id],(err_select,res_select,fields_query)=>
        {
        if(err_select != null)
        {
            console.log("Error en la consulta de la bbdd");
            return res_post.status(500).json({error:"Error interno del server"});
        }
        
        // si el array viene vacío([0] filas=length=0) el dispositivo no existe.
        if(res_select.length === 0)
        {
            console.log("el dispositivo no existe");
            console.log(res_select);
            return res_post.status(404).json({error:'no existe el dispositivo'});
        }

        // 6. Si el dispositivo existe, verificamos que el estado nuevo que llega en el post sea distinto al actual en la bbdd.

        const estado_actual = res_select[0].state;      // res_select[0] es la primer fila

        if(estado_actual == state)
        {
            console.log("el estado nuevo es igual al actual, devolvemos un 400 bad request");
            return res_post.status(400).json({error:"el estado nuevo coincide con el actual"});      
        }

        // Terminadas las validaciones, hacemos el UPDATE para actualizar el valor en la bbdd.
        
        const sql_update = "UPDATE Devices SET state=? WHERE id=? ;"

        db_connection.query(sql_update,[state, id],(err_update,res_update,fields)=>
        {
            if(err_update == null)
            {   
                console.log("El dispostivo fue actualizado correctamente");
                return res_post.status(200).json({
                mensaje: "Dispositivo actualizado",
                id:id,
                status:state
                });
            }
            else
            {
                console.log("Algo salió mal:",err_update);
                return res_post.status(500).json({error:"Error en la base de datos"});
            }
        })
        });
    }
)


//------------------ ESCUCHAMOS LO QUE ENTRA AL PUERTO ----------------------------//

app.listen(PORT, function(req, res) {
    console.log("NodeJS API running correctly");
});

//=======[ End of file ]=======================================================
