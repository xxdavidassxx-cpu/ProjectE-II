export interface Pastor {
    id: string;
    name: string;
    contact: string;
}

export interface Lider {
    id: string;
    name: string;
    contact: string;
}

export interface Contato {
    id: string;
    type: string;
    value: string;
}

export interface Igreja {
    id: string;
    name: string;
    location: string;
    pastors: Pastor[];
    lideres: Lider[];
    contatos: Contato[];
}