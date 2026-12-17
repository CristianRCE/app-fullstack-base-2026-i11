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
    
    private eliminarDispositivo(idDispositivo:number):void
    {
        const id = idDispositivo;

        let http_delete:XMLHttpRequest = new XMLHttpRequest();

        http_delete.onreadystatechange = ()=>
        {
            if(http_delete.readyState == 4)
            {
                if(http_delete.status == 200)
                {
                    console.log("Se eliminó correctamente el dispositivo")
                }
            }
        }

        // realizamos la petición delete

        http_delete.open("DELETE",`http://localhost:8000/devices/${id}`,true);

        //http_delete.setRequestHeader("Content-Type","application/json");   no hace falta

        // envío un body vacío ya que el id viaja en la URL.
        http_delete.send(null);
    }
    
    private agregarDispositivo(nameNewDispositivo:string, descrNewDispositivo:string,stateNewDispositivo:number, typeNewDispositivo:number ):void 
    {
        // objeto con todos los elementos del nuevo dispositivo. Enviar BODY tal cual lo requiere el back end.
        let data_new_device = {
            name:nameNewDispositivo,
            description:descrNewDispositivo,
            state:stateNewDispositivo,
            type:typeNewDispositivo
        };

        let post_new_device:XMLHttpRequest = new XMLHttpRequest();

        // acá se trata las respuestas del servidor. Esta función solo guarda los estados.
        
        post_new_device.onreadystatechange = ()=>
        {
            if(post_new_device.readyState == 4)
            {
                if(post_new_device.status == 200)
                {
                    console.log("El dispositivo se agregó exitosamente", post_new_device.response);
                }
            }
        }

        // abrimos la conexión y enviamos el paquete http. Primero se ejecuta esto antes que el onreadystatechange

        post_new_device.open("POST",`http://localhost:8000/devices/`,true);

        post_new_device.setRequestHeader("Content-Type","application/json");

        post_new_device.send(JSON.stringify(data_new_device));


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
        
        // analizo de que id provino el evento click y llamo a un método.
        switch(elemento.id)
        {
            case "btnAgregarPressed":
                console.log("Se hizo click desde el botón agregar del modal");

                // busco los inputs donde se cargaron los parámetros.
                let nameNewDevice = document.getElementById("nameDevice") as HTMLInputElement;
                let descrNewDevice = document.getElementById("descrDevice") as HTMLInputElement;
                let stateNewDevice = document.getElementById("stateDevice") as HTMLInputElement;
                let typeNewDevice = document.getElementById("typeDevice") as HTMLInputElement;

                let name = String(nameNewDevice.value);
                let description = String(descrNewDevice.value);
                let state = Number(stateNewDevice.value);
                let type = Number(typeNewDevice.value);

                this.agregarDispositivo(name,description,state,type);
                break;
            case "btnEliminarPressed":
                console.log("Se hizo click en el botón eliminar del modal");
                
                // busco el input donde se escribió el id:
                let id_input = document.getElementById("idDeviceDel") as HTMLInputElement;

                // leo el valor cargado y se lo paso al método.
                let id_delete = Number(id_input.value);
                this.eliminarDispositivo(id_delete);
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
    let btnAgregar:HTMLInputElement = document.getElementById("btnAgregarPressed") as HTMLInputElement;
    let btnEliminar:HTMLInputElement = document.getElementById("btnEliminarPressed") as HTMLInputElement;
    let swLampara1:HTMLInputElement = document.getElementById("sw_lampara_1") as HTMLInputElement;
    let swLampara2:HTMLInputElement = document.getElementById("sw_lampara_2") as HTMLInputElement;
    let rgVentilador:HTMLInputElement = document.getElementById("range_ventilador") as HTMLInputElement ;
    
    // Agregamos un listener para los eventos click (botones) y change(para sw y selectores).
    btnAgregar.addEventListener("click",miClase)  // Si ocurre el evento click, ejecuta el handler miClase.
    btnEliminar.addEventListener("click",miClase)
    swLampara1.addEventListener("change",miClase)
    swLampara2.addEventListener("change",miClase)
    rgVentilador.addEventListener("change",miClase)
    
    // modales 
    let modalAgregarDev:HTMLElement = document.getElementById("modalAgregar") as HTMLElement;
    let modalEliminarDev:HTMLElement = document.getElementById("modalEliminar") as HTMLElement;

    // inicializamos los modales.
    let instanceAgregar = M.Modal.init(modalAgregarDev,null);
    let instanceEliminar = M.Modal.init(modalEliminarDev,null);

    const sliders = document.querySelectorAll('input[type=range]');
    M.Range.init(sliders);

    }
);