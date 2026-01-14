const roads = [
    "Alice's House-Bob's House", "Alice's House-Cabin",
    "Alice's House-Post Office", "Bob's House-Town Hall",
    "Daria's House-Ernie's House", "Daria's House-Town Hall",
    "Ernie's House-Grete's House", "Grete's House-Farm",
    "Grete's House-Shop", "Marketplace-Farm",
    "Marketplace-Post Office", "Marketplace-Shop",
    "Marketplace-Town Hall", "Shop-Town Hall"
];
function buildGraph(edges){
    let graph = Object.create(null);
    for (let [from, to] of edges.map(r => r.split("-"))){
        if (!graph[from]) graph[from] = [];
        if (!graph[to]) graph[to] = [];
        graph[from].push(to);
        graph[to].push(from);
      
    }
    return graph;
}
const roadGraph = buildGraph(roads);

const places = {
    "Post Office": [100, 200],
    "Alice's House": [200, 200],
    "Cabin": [300, 100],
    "Bob's House": [200, 100],
    "Town Hall": [100, 100],
    "Marketplace": [300, 200],
    "Daria's House": [100, 300],
    "Ernie's House": [200, 300],
    "Grete's House": [300, 300],
    "Farm": [400, 300],
    "Shop": [400, 200]
}

class VillageState{
    constructor(place, parcels){
        this.place = place;
        this.parcels = parcels;
    }
    move(destination){
        if(!roadGraph[this.place].includes(destination)){
            return this;
        }else{
            let parcels = this.parcels.map(p => {
               if(p.place !== this.place) return p;
               return{place: destination, address: p.address};
            }).filter(p => p.place !== p.address);
                return new VillageState(destination, parcels);
        }
        
    }
    static random(parcelCount = 5){
        const placesNames = Object.keys(roadGraph);
        let parcels = [];
        for(let i = 0; i < parcelCount; i++){
            let address = randomPick(placesNames);
            let place;
            do{
              place = randomPick(placesNames);
            } while(place === address);
            parcels.push({place,address});
        }
        return new VillageState("Post Office", parcels);
    }
}
function randomPick(array){
    return array[Math.floor(Math.random() * array.length)];
}
function findRoute(graph, from, to){
    let work = [{at: from, route: []}];
    for(let i = 0; i < work.length; i++){
        let{at, route} = work[i];
        for(let place of graph[at]){
            if(place === to) return route.concat(place);
            if(!work.some(w => w.at === place))
                work.push({at: place, route: route.concat(place)});
        }
    }
}
function goalOrientedRobot({place, parcels}, route){
    if (route.length === 0){
        let parcel = parcels[0];
        if(parcel.place !== place){
            route = findRoute(roadGraph, place, parcel.place) || [];
        } else{
            route = findRoute(roadGraph, place, parcel.address);
        }
    }
    return {direction: route[0], memory: route.slice(1)};
}

const canvas = document.getElementById("villageMap");
const ctx = canvas.getContext("2d");
const canvasWidth = 500;
const canvasHeight = 400;
canvas.width = canvasWidth;
canvas.height = canvasHeight;



function drawVillage(state){
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

//Draw roads
for(let place in roadGraph){
    let[x1, y1] = places[place];
    for(let destination of roadGraph[place]){
        let[x2, y2] = places[destination];
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = "#black";
        ctx.stroke();
    }
}

//Draw places
for(let place in places){
    let[x, y] = places[place];
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fillStyle = place === state.place ? "orange" : "gray";
    ctx.fill();
    ctx.strokeText(place, x - 20, y -15);
}

//Draw parcels
for(let p of state.parcels){
    let [x, y] = places[p.place];
    ctx.fillStyle = "blue";
    ctx.fillRect(x - 3, y - 3, 6, 6);
}

}

function runVisualRobot(state, robot, memory){
    let turn = 0;
    function step(){
        drawVillage(state);
        if(state.parcels.length === 0){
            alert(`All parcels delivered in ${turn} turns!`);
            return;
        }
        let action = robot(state, memory);
        state = state.move(action.direction);
        memory = action.memory;
        turn++;
        setTimeout(step, 1000);
    }

    step();
}

document.getElementById("startButton").onclick = () => {
    let state = VillageState.random();
    runVisualRobot(state, goalOrientedRobot, []);
};