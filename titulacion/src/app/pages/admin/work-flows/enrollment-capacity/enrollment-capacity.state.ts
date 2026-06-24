export interface EnrollmentCapacityState {
    configuration: EnrollmentCapacityInfo;
}

export interface EnrollmentCapacityInfo {
    academicPeriodId: string | null;
    careerId: string | null;
    parallelId: string | null;
    workdayId: string | null;
    schoolPeriodId: string | null;
    capacity: number | null;
}

export const INITIAL_ENROLLMENT_CAPACITY_STATE: EnrollmentCapacityState = {

    configuration: {

        academicPeriodId: null,

        careerId: null,

        parallelId: null,

        workdayId: null,

        schoolPeriodId: null,

        capacity: null,

    }

};