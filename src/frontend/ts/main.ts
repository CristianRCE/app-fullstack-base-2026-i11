//====================================[ CLASE MAIN ]==================================================//

declare var M:any;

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
    
    private changeStateDevice(idDispositivo:number, nuevoEstado:number, typeDevice:number):void
    {
        // Armamos un objeto con el formato que espera el back-end
        let data = {
            state: nuevoEstado,
            type:typeDevice
        };

        let post_lamp:XMLHttpRequest = new XMLHttpRequest();

        // acá se trata las respuestas del servidor. Esta función solo guarda los estados.
        post_lamp.onreadystatechange = ()=>
        {
            if(post_lamp.readyState == 4)
            {
                if(post_lamp.status == 200)
                {
                    console.log("Estado actualizado en el back end", post_lamp.response);
                }
            }
        }

        // abrimos la conexión y enviamos el paquete http. Primero se ejecuta esto antes que el onreadystatechange

        post_lamp.open("POST",`http://localhost:8000/devices/${idDispositivo}`,true);

        post_lamp.setRequestHeader("Content-Type","application/json");

        post_lamp.send(JSON.stringify(data));
    }
    // ===============================[HANDLER EVENT]=======================================//

    // Cuando ocurre un evento, ya sea change o click, se ejecuta el siguiente handler.
    handleEvent(object: Event): void 
    {   
        const elemento = object.target as HTMLInputElement;  //extraigo la línea html que produjo el evento.
        
        switch(elemento.id)
        {
            case "btnConsultar":
                console.log("Se hizo click desde el botón 1");
                //this.buscarDispositivos();
                break;
            case "btnEliminar":
                console.log("Se hizo click en el botón 2");
                //this.agregarDispositivo();
                break;
            case "sw_lampara_1":
                console.log("se hizo click en el switch de la lámpara 1",elemento.checked);
                this.changeStateDevice(1,Number(elemento.checked),0);
                break;
            case "sw_lampara_2":
                console.log("se hizo click en el switch de la lámpara 2",elemento.checked);
                this.changeStateDevice(2,Number(elemento.checked),0);
                break;
            case "range_ventilador":
                console.log("se hizo click en el selector del ventilador",elemento.value);
                this.changeStateDevice(3,Number(elemento.value),1);
                break;
            default:
                console.log("EL click provino de un elemento no identificado");
                break;
        }
    }
} 

//================================= [ EVENT LISTENER] ===============================================//
// Le pasamos un objeto de la clase Main.
window.addEventListener("load",()=>
    {
    
    // Instanciamos un objeto del tipo Main con los métodos para hacer la request http.
    let miClase: Main = new Main();

    // Recuperamos los elementos del dashboard por su id.
    let btnConsultar:HTMLInputElement = document.getElementById("btnConsultar") as HTMLInputElement;
    let btnEliminar:HTMLInputElement = document.getElementById("btnEliminar") as HTMLInputElement;
    let swLampara1:HTMLInputElement = document.getElementById("sw_lampara_1") as HTMLInputElement;
    let swLampara2:HTMLInputElement = document.getElementById("sw_lampara_2") as HTMLInputElement;
    let rgVentilador:HTMLInputElement = document.getElementById("range_ventilador") as HTMLInputElement ;
    let modalAgregarDev:HTMLElement = document.getElementById("modalAgregar") as HTMLElement;
    let modalEliminarDev:HTMLElement = document.getElementById("modalEliminar") as HTMLElement;

    // Agregamos un listener para los eventos click (botones) y change(para sw y selectores).
    btnConsultar.addEventListener("click",miClase)  // Si ocurre el evento click, ejecuta el handler miClase.
    btnEliminar.addEventListener("click",miClase)
    swLampara1.addEventListener("change",miClase)
    swLampara2.addEventListener("change",miClase)
    rgVentilador.addEventListener("change",miClase)
    
    // inicializamos el modal.
    let instanceAgregar = M.Modal.init(modalAgregarDev,null);
    let instanceEliminar = M.Modal.init(modalEliminarDev,null);

    const sliders = document.querySelectorAll('input[type=range]');
    M.Range.init(sliders);

    }
);