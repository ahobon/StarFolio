import { Planet } from "./Planet";

export class Galaxy {
    private planets: Planet[] = [];

    getPlanets(): Planet[] {
        return this.planets;
    }

    public initPlanets(): void {
        this.planets.push(new Planet("Project1","lorem ipsum dolor sit amet", "default", "ifalei_planette_starfolio.png", 120, 100));
        this.planets.push(new Planet("Project2 but i need a super long name ^^","consectetur adipiscing elit", "default", "ifalei_planette_starfolio.png", 10, 175));
        this.planets.push(new Planet("Project3","sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.", "default", "ifalei_planette_starfolio.png", 160, 300));
    }
}