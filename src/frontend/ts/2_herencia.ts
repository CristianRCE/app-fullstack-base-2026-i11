class Usuario extends Persona{
    private mail:string="";
    private password:string="";

    // el constructor hijo debe tener los mismos argumentos que el constructor padre.
    constructor(nom:string, ape: string, dn: number,mail:string, password:string){
        // con super le pasamos los argumentos a la clase padre para que construya el primero.
        super(nom,ape,dn);
        this.mail = mail;
        this.password = password;
    }
}

// Usuario va a tener todo el comportmaineto de una persona y del usuario también.


