import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { types, flow } from 'mobx-state-tree';
import { store } from './store';
// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;
describe('Store (mobx-state-tree integration)', () => {
    let testStore;
    beforeEach(() => {
        testStore = types.model({
            users: types.array(types.model({
                email: types.string,
                gender: types.enumeration(['male', 'female']),
                id: types.identifier,
                name: types.model({
                    first: types.string,
                    last: types.string
                }),
                picture: types.model({
                    large: types.string
                })
            })),
            usersOrder: types.enumeration(['name', 'id'])
        })
            .views(self => ({
            getSortedUsers() {
                if (self.usersOrder === 'name')
                    return self.users.slice().sort((a, b) => a.name.first > b.name.first ? 1 : -1);
                if (self.usersOrder === 'id')
                    return self.users.slice().sort((a, b) => a.id > b.id ? 1 : -1);
                throw Error(`Unknown ordering ${self.usersOrder}`);
            }
        }))
            .actions(self => ({
            addUser: flow(function* () {
                const data = yield fetch('https://randomuser.me/api?results=1')
                    .then(res => res.json())
                    .then(data => data.results.map((user) => ({
                    ...user,
                    id: user.login.username
                })));
                self.users.push(...data);
            }),
            loadUsers: flow(function* () {
                const data = yield fetch(`https://randomuser.me/api?seed=${12321}&results=12`)
                    .then(res => res.json())
                    .then(data => data.results.map((user) => ({
                    ...user,
                    id: user.login.username
                })));
                self.users.replace(data);
            }),
            deleteUser(id) {
                const user = self.users.find(u => u.id === id);
                if (user != null)
                    self.users.remove(user);
            },
            setUsersOrder(order) {
                self.usersOrder = order;
            }
        }))
            .create({
            usersOrder: 'name',
            users: []
        });
        mockFetch.mockClear();
    });
    afterEach(() => {
        vi.clearAllMocks();
    });
    describe('mobx-state-tree types integration', () => {
        it('should create store instance with correct types', () => {
            expect(testStore.usersOrder).toBe('name');
            expect(testStore.users).toHaveLength(0);
        });
        it('should validate model structure with types.model', () => {
            const user = {
                email: 'test@test.com',
                gender: 'male',
                id: 'test123',
                name: { first: 'John', last: 'Doe' },
                picture: { large: 'http://example.com/pic.jpg' }
            };
            expect(() => testStore.users.push(user)).not.toThrow();
            expect(testStore.users).toHaveLength(1);
        });
        it('should enforce type constraints on enumeration', () => {
            expect(() => testStore.setUsersOrder('name')).not.toThrow();
            expect(() => testStore.setUsersOrder('id')).not.toThrow();
            expect(testStore.usersOrder).toBe('id');
        });
        it('should enforce identifier type on user id', () => {
            const user1 = {
                email: 'test1@test.com',
                gender: 'male',
                id: 'user1',
                name: { first: 'John', last: 'Doe' },
                picture: { large: 'http://example.com/pic1.jpg' }
            };
            const user2 = {
                email: 'test2@test.com',
                gender: 'female',
                id: 'user1', // duplicate identifier
                name: { first: 'Jane', last: 'Doe' },
                picture: { large: 'http://example.com/pic2.jpg' }
            };
            testStore.users.push(user1);
            expect(() => testStore.users.push(user2)).toThrow();
        });
    });
    describe('flow actions integration', () => {
        it('should handle addUser flow with mocked fetch', async () => {
            const mockUser = {
                email: 'john@example.com',
                gender: 'male',
                login: { username: 'john123' },
                name: { first: 'John', last: 'Doe' },
                picture: { large: 'http://example.com/john.jpg' }
            };
            mockFetch
                .mockResolvedValueOnce({
                json: () => Promise.resolve({ results: [mockUser] })
            });
            await testStore.addUser();
            expect(mockFetch).toHaveBeenCalledWith('https://randomuser.me/api?results=1');
            expect(testStore.users).toHaveLength(1);
            expect(testStore.users[0].id).toBe('john123');
            expect(testStore.users[0].name.first).toBe('John');
        });
        it('should handle loadUsers flow with specific seed', async () => {
            const mockUsers = [
                {
                    email: 'user1@example.com',
                    gender: 'male',
                    login: { username: 'user1' },
                    name: { first: 'Alice', last: 'Smith' },
                    picture: { large: 'http://example.com/alice.jpg' }
                },
                {
                    email: 'user2@example.com',
                    gender: 'female',
                    login: { username: 'user2' },
                    name: { first: 'Bob', last: 'Jones' },
                    picture: { large: 'http://example.com/bob.jpg' }
                }
            ];
            mockFetch
                .mockResolvedValueOnce({
                json: () => Promise.resolve({ results: mockUsers })
            });
            await testStore.loadUsers();
            expect(mockFetch).toHaveBeenCalledWith('https://randomuser.me/api?seed=12321&results=12');
            expect(testStore.users).toHaveLength(2);
            expect(testStore.users.map(u => u.id)).toEqual(['user1', 'user2']);
        });
        it('should handle flow errors gracefully', async () => {
            mockFetch.mockRejectedValueOnce(new Error('Network error'));
            await expect(testStore.addUser()).rejects.toThrow('Network error');
            expect(testStore.users).toHaveLength(0);
        });
    });
    describe('Instance type integration', () => {
        it('should correctly type Instance from mobx-state-tree', () => {
            // Type assertion to ensure Instance<typeof Store> works
            const storeInstance = testStore;
            expect(storeInstance.usersOrder).toBe('name');
            expect(typeof storeInstance.getSortedUsers).toBe('function');
            expect(typeof storeInstance.addUser).toBe('function');
            expect(typeof storeInstance.deleteUser).toBe('function');
        });
    });
    describe('views with sorting logic', () => {
        beforeEach(() => {
            const users = [
                {
                    email: 'alice@test.com',
                    gender: 'female',
                    id: 'alice123',
                    name: { first: 'Alice', last: 'Smith' },
                    picture: { large: 'http://example.com/alice.jpg' }
                },
                {
                    email: 'bob@test.com',
                    gender: 'male',
                    id: 'bob456',
                    name: { first: 'Bob', last: 'Jones' },
                    picture: { large: 'http://example.com/bob.jpg' }
                },
                {
                    email: 'charlie@test.com',
                    gender: 'male',
                    id: 'charlie789',
                    name: { first: 'Charlie', last: 'Brown' },
                    picture: { large: 'http://example.com/charlie.jpg' }
                }
            ];
            testStore.users.replace(users);
        });
        it('should sort by name when usersOrder is name', () => {
            testStore.setUsersOrder('name');
            const sorted = testStore.getSortedUsers();
            expect(sorted.map(u => u.name.first)).toEqual(['Alice', 'Bob', 'Charlie']);
        });
        it('should sort by id when usersOrder is id', () => {
            testStore.setUsersOrder('id');
            const sorted = testStore.getSortedUsers();
            expect(sorted.map(u => u.id)).toEqual(['alice123', 'bob456', 'charlie789']);
        });
        it('should throw error for unknown ordering', () => {
            // Force invalid state for testing
            testStore.usersOrder = 'invalid';
            expect(() => testStore.getSortedUsers()).toThrow('Unknown ordering invalid');
        });
    });
    describe('exported store instance', () => {
        it('should provide correctly initialized store', () => {
            expect(store.usersOrder).toBe('name');
            expect(store.users).toHaveLength(0);
            expect(typeof store.getSortedUsers).toBe('function');
            expect(typeof store.addUser).toBe('function');
        });
    });
});
