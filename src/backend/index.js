//=======[ Settings, Imports & Data ]==========================================

var PORT    = 3000;  // definimos el puerto del back end.

var express = require('express'); // importamos la librería de express
var app     = express();          // instanciamos 
var db_connection   = require('./mysql-connector');  // buscamos el archivo para conectarnos a la bbdd

// la conexión a la bbdd queda de forma persistente.

// Middleware: to parse application/json
app.use(express.json()); 
// Middleware: to serve static files
app.use(express.static('/home/node/app/static/'));

//=======[ Main module code ]==================================================//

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
            }
        }
    )
});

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

    // 2. Verificamos que el tipo solamente sea 1 o 2.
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
    // 4. Verificamos que si es de tipo 1, que el status vaya de 0 a 3 (0-1-2-3).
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

app.listen(PORT, function(req, res) {
    console.log("NodeJS API running correctly");
});

//=======[ End of file ]=======================================================
