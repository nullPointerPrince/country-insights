export function groupByCurrency(countries){
    const groups={};
    for(const country of countries){
        const name = country?.name?.common;
        const currencies = country?.currencies || null;
        if(!name || !currencies) continue;
        for(const code of Object.keys(currencies)){
            if(!groups[code]) groups[code]=[];
            groups[code].push(name);
        }
    }

    for(const code of Object.keys(groups)){
        groups[code].sort((a,b)=>a.localeCompare(b));
    }

    return groups;
}