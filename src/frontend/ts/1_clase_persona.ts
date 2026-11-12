class Persona implements Mostrador{
    // Atributos
    private nombre:string = "";
    private apellido:string = "";
    private dni:number = 0;
    
    constructor(nom:string, ape: string, dn: number)
    {
        this.nombre = nom;
        this.apellido = ape;
        this.dni = dn;

    }mostrarEnAlert(): void {
        alert (this.nombre + this.apellido + this.dni);    // así lo defino 

    }
    mostrarEnConsola(): void {
        console.log(this.nombre + this.apellido + this.dni);
    }
    ;

    // Métodos o comportamientos
    public saludar()
    {
        this.mostrarEnConsola();
        alert("Hola, soy"+ this.nombre);
    }
    
    // Si lo pongo como privado no lo puedo usar fuera de la clase. Podríamos hacer solamente:
    // this.mostrarDatos(); Queda como un método interno.
    public modificarNombre(nombre:string)
    {
        this.nombre = nombre;
    }

    public getNombre():string{
        return this.nombre;
    }
}










