import { Planet } from "./Planet";

export class Galaxy {
    private planets: Planet[] = [];

    getPlanets(): Planet[] {
        return this.planets;
    }

    public initPlanets(): void {
        this.planets.push(new Planet("Latice","Projet visant à refaire en Java et JavaFX le jeu de société Latice.", "/projects/latice", "ifalei-planet-starfolio.png", 120, 90));
        this.planets.push(new Planet("Project2 but i need a super long name ^^ but i need something realy long","consectetur adipiscing elit", "/projects/project2", "ifalei-planet-starfolio.png", 10, 49));
        this.planets.push(new Planet("Project3","sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.", "/projects/project3", "ifalei-planet-starfolio.png", 160, 83));
        this.planets.push(new Planet("Qui suis-je ?", "Présentation de qui est Adam Hobon, un apprenti développeur et artiste à ses heures perdues.", "/whoami", "ifalei-planet-starfolio.png", 0, 0));
    }
}