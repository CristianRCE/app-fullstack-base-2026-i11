// Hacemos una clase que escuche el evento click del botón
class Main implements EventListenerObject
{
    public persona:Persona;

    constructor()
    {
        this.persona = new Persona("Cristian","ROMERO",12456345);
    }

    // petición asíncrona al back end para consultar el endpoint que entrega los dispositivos.
    private buscarDispositivos():void
    {
        let consulta:XMLHttpRequest = new XMLHttpRequest();
        
        consulta.onreadystatechange = ()=> {
            if(consulta.readyState == 4)    
            {
                if(consulta.status == 200)
                {
                    console.log(consulta.responseText);
                    let divGetDevices:HTMLElement = document.getElementById("divGetDevices") as HTMLElement;
                    divGetDevices.innerHTML = consulta.responseText;
                }    
            }
        }
        consulta.open("GET","http://localhost:8000/devices",true);

        consulta.send();

        console.log("Terminé de hacer la consulta");

    }

    private agregarDispositivo():void 
    {
        // Recuperamos el elemento DOM del html que contiene cada value.
        let idInput = document.getElementById("idDevice") as HTMLInputElement;
        let nameInput = document.getElementById("nameDevice") as HTMLInputElement;
        let descrInput = document.getElementById("descrDevice") as HTMLInputElement;
        let stateInput = document.getElementById("stateDevice") as HTMLInputElement;
        let typeInput = document.getElementById("typeDevice") as HTMLInputElement;

        // Armamos un objeto que contenga los values de cada elemento del DOM.
        let newDevice = 
        {
            id: Number(idInput.value),
            name: nameInput.value,
            description: descrInput.value,
            state: Number(stateInput.value),
            type:Number(typeInput.value) 
        }        

        // Imprimimos lo cargado en el formulario.
        console.log("Nuevo dispositivo cargado", newDevice);

        // Hacemos un POST al endpoint para agregar un dispositivo nuevo.
        let AddNewDevice:XMLHttpRequest = new XMLHttpRequest();
        
        AddNewDevice.onreadystatechange = ()=>
        {
            if(AddNewDevice.readyState == 4)
            {
                if(AddNewDevice.status == 200 || AddNewDevice.status == 201)
                {
                    this.buscarDispositivos();
                }
            }
        };

        // Realizamos el POST al endpoint /devices.
        AddNewDevice.open("POST","http://localhost:8000/devices",true);

        // OBLIGATORIO: le avisamos al back end que el body va en formato json.
        AddNewDevice.setRequestHeader("Content-Type","application/json");
        
        // Convertimos el objeto a formato json y lo enviamos.
        AddNewDevice.send(JSON.stringify(newDevice));

    }

    // Cuando ocurre un evento, el navegador genera un paquete de datos y los guarda en object.
    handleEvent(object: Event): void 
    {   
        
        const button = object.target as HTMLElement;  //extraigo la línea html que produjo el evento.
        
        switch(button.id)
        {
            case "btnConsultar":
                alert("Se hizo click desde el botón 1");
                console.log("Se hizo click desde el botón 1");
                this.buscarDispositivos();
                break;
            case "btnGuardar":
                // ejecutamos el método guardar dispositivo nuevo.
                this.agregarDispositivo();
                break;
            default:
                console.log("EL click provino de un elemento no identificado");
                break;
        }
        
        //alert("Se hizo click" + this.persona.getNombre())
        
        //console.log(object);  // paquete de datos generado por el navegador cuando hacemos click.
        //console.log(object.target); // en target se guarda una referencia a la línea html que produjo el evento.
        //console.log("El id que produjo el click es" + button.id); // leemos el atributo id que identifica esa línea html.
    }
} 

// Le pasamos un objeto de la clase Main.
window.addEventListener("load",()=>
    {
    let miClase: Main = new Main();

    let btnConsultar:HTMLInputElement = document.getElementById("btnConsultar") as HTMLInputElement;
    let btnGuardar:HTMLInputElement = document.getElementById("btnGuardar") as HTMLInputElement;
    // manipulamos el botón:
    // button.innerHTML = "Lo cambié desde la programación";
    btnConsultar.addEventListener("click",miClase)  // Si hay un evento click, ejecutá el handvent del objeto miCLase.
    btnGuardar.addEventListener("click",miClase)  
    // usando una clase puedo hacer muchas mas cosas que con una simple función

    // Oculto el formulario cuando se ingresa algo:


    // lo ocultamos con la siguiente línea.
    //  div_form.hidden = true;

    // Eliminamos todo el contenido del div.

    }
);


