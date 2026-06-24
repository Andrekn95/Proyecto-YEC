import {computed, Injectable, signal} from '@angular/core';

import {

    EnrollmentCapacityInfo,
    EnrollmentCapacityState,
    INITIAL_ENROLLMENT_CAPACITY_STATE

} from './enrollment-capacity.state';

const FORM_STATE_KEY = 'enrollment-capacity';

@Injectable({
    providedIn: 'root'
})
export class EnrollmentCapacityStore {

    readonly formState = signal<EnrollmentCapacityState>(
        this.loadFromStorage()
    );

    readonly formErrors =
        signal<Record<string, string[]>>({});

    readonly configuration =
        computed(() => this.formState().configuration);

    updateConfiguration(
        data: Partial<EnrollmentCapacityInfo>
    ) {

        this.formState.update(state => ({

            ...state,

            configuration: {

                ...state.configuration,

                ...data,

            }

        }));

    }

    private loadFromStorage(): EnrollmentCapacityState {

        const stored =
            sessionStorage.getItem(FORM_STATE_KEY);

        return stored
            ? JSON.parse(stored)
            : INITIAL_ENROLLMENT_CAPACITY_STATE;

    }

}