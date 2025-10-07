import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Profile } from './profile';
import { observable } from 'mobx';
// Mock the external dependencies
vi.mock('./router', () => ({
    RouteChildProps: {}
}));
vi.mock('./store', () => ({
    store: {
        users: observable([
            {
                id: 'user1',
                name: { first: 'John', last: 'Doe' },
                gender: 'male',
                email: 'john@example.com',
                picture: { large: 'https://example.com/avatar.jpg' }
            },
            {
                id: 'user2',
                name: { first: 'Jane', last: 'Smith' },
                gender: 'female',
                email: 'jane@example.com',
                picture: { large: 'https://example.com/avatar2.jpg' }
            }
        ]),
        deleteUser: vi.fn()
    }
}));
describe('Profile Component - MobX Integration', () => {
    let profileInstance;
    let mockProps;
    beforeEach(() => {
        mockProps = {
            route: 'user1'
        };
        profileInstance = new Profile(mockProps);
        vi.clearAllMocks();
        vi.useFakeTimers();
    });
    afterEach(() => {
        vi.useRealTimers();
    });
    describe('MobX Observable Properties', () => {
        it('should initialize observable id as empty string', () => {
            const newProfile = new Profile({});
            expect(newProfile.id).toBe('');
        });
        it('should initialize observable busy as false', () => {
            const newProfile = new Profile({});
            expect(newProfile.busy).toBe(false);
        });
        it('should update observable id when props change', () => {
            profileInstance.componentDidMount();
            expect(profileInstance.id).toBe('user1');
        });
        it('should update observable id through componentWillReceiveProps', () => {
            const newProps = { route: 'user2' };
            profileInstance.componentWillReceiveProps(newProps);
            expect(profileInstance.id).toBe('user2');
        });
    });
    describe('MobX Computed Properties', () => {
        it('should compute user based on id', () => {
            profileInstance.id = 'user1';
            const user = profileInstance.user;
            expect(user).toBeDefined();
            expect(user === null || user === void 0 ? void 0 : user.id).toBe('user1');
            expect(user === null || user === void 0 ? void 0 : user.name.first).toBe('John');
        });
        it('should return undefined for non-existent user id', () => {
            profileInstance.id = 'nonexistent';
            const user = profileInstance.user;
            expect(user).toBeUndefined();
        });
        it('should recompute when id observable changes', () => {
            var _a, _b;
            profileInstance.id = 'user1';
            expect((_a = profileInstance.user) === null || _a === void 0 ? void 0 : _a.name.first).toBe('John');
            profileInstance.id = 'user2';
            expect((_b = profileInstance.user) === null || _b === void 0 ? void 0 : _b.name.first).toBe('Jane');
        });
    });
    describe('MobX Observer Decorator Behavior', () => {
        it('should render null when user is null', () => {
            profileInstance.id = 'nonexistent';
            const result = profileInstance.render();
            expect(result).toBeNull();
        });
        it('should render user profile when user exists', () => {
            profileInstance.id = 'user1';
            const result = profileInstance.render();
            expect(result).toBeDefined();
            expect(result === null || result === void 0 ? void 0 : result.type).toBe('div');
        });
        it('should update button class based on busy observable', () => {
            profileInstance.id = 'user1';
            profileInstance.busy = false;
            let result = profileInstance.render();
            const button = result === null || result === void 0 ? void 0 : result.props.children[2].props.children;
            expect(button.props.class).toBe('secondary');
            expect(button.props.disabled).toBe(false);
            profileInstance.busy = true;
            result = profileInstance.render();
            const busyButton = result === null || result === void 0 ? void 0 : result.props.children[2].props.children;
            expect(busyButton.props.class).toBe('secondary busy');
            expect(busyButton.props.disabled).toBe(true);
        });
        it('should render correct gender emoji for male user', () => {
            profileInstance.id = 'user1';
            const result = profileInstance.render();
            const genderText = result === null || result === void 0 ? void 0 : result.props.children[2].props.children[0].props.children;
            expect(genderText[0]).toBe('👨');
        });
        it('should render correct gender emoji for female user', () => {
            profileInstance.id = 'user2';
            const result = profileInstance.render();
            const genderText = result === null || result === void 0 ? void 0 : result.props.children[2].props.children[0].props.children;
            expect(genderText[0]).toBe('👩');
        });
    });
    describe('Async Remove Method with Observable State', () => {
        it('should set busy observable during remove operation', async () => {
            profileInstance.id = 'user1';
            expect(profileInstance.busy).toBe(false);
            const removePromise = profileInstance.remove();
            expect(profileInstance.busy).toBe(true);
            vi.advanceTimersByTime(1500);
            await removePromise;
            expect(profileInstance.busy).toBe(false);
        });
        it('should call store.deleteUser with correct id', async () => {
            const { store } = await import('./store');
            profileInstance.id = 'user1';
            const removePromise = profileInstance.remove();
            vi.advanceTimersByTime(1500);
            await removePromise;
            expect(store.deleteUser).toHaveBeenCalledWith('user1');
        });
        it('should handle remove operation with empty id', async () => {
            const { store } = await import('./store');
            profileInstance.id = '';
            const removePromise = profileInstance.remove();
            vi.advanceTimersByTime(1500);
            await removePromise;
            expect(store.deleteUser).toHaveBeenCalledWith('');
            expect(profileInstance.busy).toBe(false);
        });
    });
    describe('Component Lifecycle with MobX', () => {
        it('should handle componentDidMount with undefined route', () => {
            const propsWithUndefinedRoute = { route: undefined };
            const profile = new Profile(propsWithUndefinedRoute);
            profile.componentDidMount();
            expect(profile.id).toBeUndefined();
        });
        it('should handle componentWillReceiveProps with different route types', () => {
            profileInstance.componentWillReceiveProps({ route: 'newUser' });
            expect(profileInstance.id).toBe('newUser');
            profileInstance.componentWillReceiveProps({ route: undefined });
            expect(profileInstance.id).toBeUndefined();
        });
    });
});
