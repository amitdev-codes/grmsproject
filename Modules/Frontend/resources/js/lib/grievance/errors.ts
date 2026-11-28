export class SimilarGrievanceConfirmationRequired extends Error {
    constructor() {
        super('Similar grievance confirmation required');
        this.name = 'SimilarGrievanceConfirmationRequired';
        // Keeps `instanceof` working when compiled to older targets.
        Object.setPrototypeOf(
            this,
            SimilarGrievanceConfirmationRequired.prototype,
        );
    }
}
