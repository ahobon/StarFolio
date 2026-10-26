export class Planet {
    private projectName: string;
    private projectDescription: string;
    private pageWay : string;
    private imageName: string;
    private StartingAngle: number;
    private distance: number;

    public getProjectName(): string {
        return this.projectName;
    }
    public getProjectDescription(): string {
        return this.projectDescription;
    }
    public getPageWay(): string {
        return this.pageWay;
    }
    public getImageName(): string {
        return this.imageName;
    }
    public getStartingAngle(): number {
        return this.StartingAngle;
    }
    public getDistance(): number {
        return this.distance;
    }

    constructor(projectName: string, projectDescription: string, pageWay: string, imageName: string, StartingAngle: number, distance: number) {
        this.projectName = projectName;
        this.projectDescription = projectDescription;
        this.pageWay = pageWay;
        this.imageName = imageName;
        this.StartingAngle = StartingAngle;
        this.distance = distance;
    }
}