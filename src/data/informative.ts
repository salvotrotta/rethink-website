/**
 * Titolari delle informative "Foto e riprese eventi", una per sede.
 *
 * Il testo dell'informativa è identico per tutte le sedi e vive nella
 * pagina; qui stanno solo i dati che cambiano. Per pubblicare quella di
 * un'altra sede basta aggiungere una voce con il suo slug: la pagina
 * /<slug>/privacy viene generata da sola.
 *
 * Senza una voce qui, /<slug>/privacy risponde 404.
 */
export type TitolareInformativa = {
  /** Denominazione del titolare, come indicata nell'informativa. */
  titolare: string;
  /**
   * Legale rappresentante. Facoltativo: l'art. 13 richiede identità e
   * recapito del titolare, non il nome della persona fisica. Se manca,
   * la frase si adatta invece di lasciare un buco.
   */
  rappresentante?: string;
  /** Email di contatto per l'esercizio dei diritti. */
  email: string;
  /**
   * Recapito a cui rivolgersi per le questioni sui dati personali.
   * Volutamente NON è un Responsabile della protezione dei dati: l'art. 37
   * non lo rende obbligatorio per un'associazione come questa, designarlo
   * imporrebbe di comunicarlo al Garante e il coordinatore sarebbe in
   * conflitto di interessi (art. 38 par. 6), perché è la stessa persona
   * che decide finalità e mezzi dei trattamenti.
   */
  contattoPrivacy?: {
    /**
     * Chi risponde, es. "Il coordinatore dell'associazione" oppure un nome
     * ("David Palomba, referente della sede,"). Va a metà frase: l'articolo
     * iniziale diventa minuscolo, un nome resta com'è.
     */
    ruolo: string;
    email: string;
  };
  /**
   * Pubblica l'email della sede anche se è ancora "in-fondazione".
   * Di regola l'email compare solo da fondata (vedi emailPubblica);
   * questa è un'eccezione decisa sede per sede.
   */
  emailInFondazione?: boolean;
};

export const INFORMATIVE: Record<string, TitolareInformativa> = {
  sapienza: {
    titolare: "Rethink Sapienza",
    rappresentante: "Oscar Michele Norelli",
    email: "sapienza@rethinkuni.it",
    contattoPrivacy: {
      ruolo: "Oscar Michele Norelli, legale rappresentante dell'associazione,",
      email: "sapienza@rethinkuni.it",
    },
  },
  uniud: {
    titolare: "Rethink UniUd",
    rappresentante: "Enrico Pizzolitto",
    email: "uniud@rethinkuni.it",
    contattoPrivacy: {
      ruolo: "Enrico Pizzolitto, referente della sede,",
      email: "uniud@rethinkuni.it",
    },
  },
  unipv: {
    titolare: "Rethink UniPv",
    rappresentante: "Giorgio Alfredo Maifredini",
    email: "unipv@rethinkuni.it",
    contattoPrivacy: {
      ruolo: "Il coordinatore dell'associazione",
      email: "unipv@rethinkuni.it",
    },
  },
  unibs: {
    titolare: "Rethink UniBs",
    rappresentante: "Leonardo Tosoni",
    email: "unibs@rethinkuni.it",
    // Deciso il 2026-11-20: email online già durante la fondazione.
    emailInFondazione: true,
    contattoPrivacy: {
      ruolo: "Il coordinatore dell'associazione",
      email: "unibs@rethinkuni.it",
    },
  },
  polito: {
    titolare: "Rethink PoliTo",
    rappresentante: "Andrea Pipitone",
    email: "polito@rethinkuni.it",
    contattoPrivacy: {
      ruolo: "Il coordinatore dell'associazione",
      email: "polito@rethinkuni.it",
    },
  },
  bocconi: {
    titolare: "Rethink UniBocconi",
    rappresentante: "Nicolò Danieli",
    email: "bocconi@rethinkuni.it",
    contattoPrivacy: {
      ruolo: "Il coordinatore dell'associazione",
      email: "bocconi@rethinkuni.it",
    },
  },
  unimib: {
    titolare: "Rethink UniMiB",
    rappresentante: "Riccardo Aprile",
    email: "unimib@rethinkuni.it",
    // Sede in fondazione: email online lo stesso, come UniPd e UniBs.
    emailInFondazione: true,
    contattoPrivacy: {
      ruolo: "Il coordinatore dell'associazione",
      email: "unimib@rethinkuni.it",
    },
  },
  polimi: {
    titolare: "Rethink PoliMi",
    rappresentante: "Davide Cassinari",
    email: "polimi@rethinkuni.it",
    // Sede in fondazione: email online lo stesso, come UniPd e UniBs.
    emailInFondazione: true,
    contattoPrivacy: {
      ruolo: "Il coordinatore dell'associazione",
      email: "polimi@rethinkuni.it",
    },
  },
  uniroma2: {
    titolare: "Rethink Tor Vergata",
    rappresentante: "David Palomba",
    email: "uniroma2@rethinkuni.it",
    // Sede in fondazione: email online lo stesso, come UniPd e UniBs.
    emailInFondazione: true,
    contattoPrivacy: {
      ruolo: "David Palomba, referente della sede,",
      email: "uniroma2@rethinkuni.it",
    },
  },
  unipd: {
    titolare: "Rethink UniPd",
    rappresentante: "Alberto Silvestri",
    email: "unipd@rethinkuni.it",
    // Deciso il 2026-11-20: email online già durante la fondazione.
    emailInFondazione: true,
    contattoPrivacy: {
      ruolo: "Il coordinatore dell'associazione",
      email: "unipd@rethinkuni.it",
    },
  },
  uniss: {
    titolare: "Rethink UniSs",
    rappresentante: "Andrea Mura",
    email: "uniss@rethinkuni.it",
    // Sede in fondazione: email online lo stesso, come UniPd e UniBs.
    emailInFondazione: true,
    contattoPrivacy: {
      ruolo: "Andrea Mura, referente della sede,",
      email: "uniss@rethinkuni.it",
    },
  },
};
