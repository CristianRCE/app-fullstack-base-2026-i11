//=======[ Settings, Imports & Data ]==========================================

var PORT    = 3000;

var express = require('express');
var app     = express();
var utils   = require('./mysql-connector');

// to parse application/json
app.use(express.json()); 
// to serve static files
app.use(express.static('/home/node/app/static/'));



//=========[ ARRAY EN MEMORIA PARA QUE PERSISTAN LOS DATOS ENTRE PETICIONES ]============//

let devices = 
[
        { 
            'id': 1, 
            'name': 'Lampara 1', 
            'description': 'Luz living', 
            'state': 0, 
            'type': 1, 
        },

        { 
            'id': 2, 
            'name': 'Ventilador 1', 
            'description': 'Ventilador Habitacion', 
            'state': 1, 
            'type': 2, 
        },
]

//=======[ Main module code ]==================================================//

app.get('/devices/', function(req, res, next) 
{
    res.status(200).send(JSON.stringify(devices));
});

app.post('/devices/',function(req,res,next)
{
    var newDevice = req.body;
    devices.push(newDevice);
    res.status(201).send(JSON.stringify(newDevice));
})

app.listen(PORT, function(req, res) {
    console.log("NodeJS API running correctly");
});

//=======[ End of file ]=======================================================
