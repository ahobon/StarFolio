export class Planet {
    private projectName: string;
    private projectDescription: string;
    private route: string;
    private imageName: string;
    private startingAngle: number;
    private orbitPercentage: number;

    public getProjectName(): string {
        return this.projectName;
    }
    public getProjectDescription(): string {
        return this.projectDescription;
    }
    public getRoute(): string {
        return this.route;
    }
    public getImageName(): string {
        return this.imageName;
    }
    public getStartingAngle(): number {
        return this.startingAngle;
    }
    public getOrbitPercentage(): number {
        return this.orbitPercentage;
    }

    constructor(projectName: string, projectDescription: string, route: string, imageName: string, startingAngle: number, orbitPercentage: number) {
        this.projectName = projectName;
        this.projectDescription = projectDescription;
        this.route = route;
        this.imageName = imageName;
        this.startingAngle = startingAngle;
        this.orbitPercentage = orbitPercentage;
    }
}