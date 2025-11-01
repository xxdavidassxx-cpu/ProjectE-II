export interface Pastor {
    name: string;
    contact: string;
}

export interface Lider {
    name: string;
    contact: string;
}

export interface Contato {
    phone: string;
    email: string;
}

export interface Igreja {
    id: string;
    name: string;
    location: string;
    pastors: Pastor[];
    lideres: Lider[];
    contatos: Contato[];
}