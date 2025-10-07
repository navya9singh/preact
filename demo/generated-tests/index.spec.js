var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render } from '@testing-library/preact';
import { observer } from 'mobx-react';
import { Component } from 'preact';
// Mock external dependencies
vi.mock('./profile', () => ({
    Profile: vi.fn(() => data - testid, "profile" > Profile, Component < /div>)
}));
vi.mock('./router', () => ({
    Link: vi.fn(({ children, href, active }) => href = { href }, className = { active, 'active': '' }, data - testid, "link" >
        { children }
        < /a>)
}), Route, vi.fn(({ children, match, component: Component }) => (data - testid) = "route", data - match, { match } >
    {} /  > , children, /div>)),
    Router;
vi.fn(({ children }) => data - testid, "router" > { children } < /div>);
;
vi.mock('./store', () => ({
    store: {
        loadUsers: vi.fn().mockResolvedValue([]),
        usersOrder: 'name',
        setUsersOrder: vi.fn(),
        getSortedUsers: vi.fn().mockReturnValue([
            {
                id: 1,
                name: { first: 'John', last: 'Doe' },
                picture: { large: 'https://example.com/john.jpg' }
            },
            {
                id: 2,
                name: { first: 'Jane', last: 'Smith' },
                picture: { large: 'https://example.com/jane.jpg' }
            }
        ])
    }
}));
vi.mock('./styles/index.scss', () => ({}));
// Create a test component to verify observer behavior
let TestObserverComponent = class TestObserverComponent extends Component {
    render() {
        return data - testid;
        "observer-test" > Observer;
        Working < /div>;
    }
};
TestObserverComponent = __decorate([
    observer
], TestObserverComponent);
describe('mobx-react integration', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });
    afterEach(() => {
        vi.restoreAllMocks();
    });
    it('should import observer decorator from mobx-react without errors', () => {
        expect(observer).toBeDefined();
        expect(typeof observer).toBe('function');
    });
    it('should apply observer decorator to class components', () => {
        const ObservedComponent = observer(TestObserverComponent);
        expect(ObservedComponent).toBeDefined();
        const { getByTestId } = render(/>);
        expect(getByTestId('observer-test')).toBeTruthy();
    });
    it('should work with decorator syntax on class components', () => {
        const { getByTestId } = render(/>);
        expect(getByTestId('observer-test')).toBeTruthy();
    });
    it('should handle observer with preact Component inheritance', () => {
        let PreactObserverComponent = class PreactObserverComponent extends Component {
            render() {
                return data - testid;
                "preact-observer" > Preact;
                Observer < /div>;
            }
        };
        PreactObserverComponent = __decorate([
            observer
        ], PreactObserverComponent);
        const { getByTestId } = render(/>);
        expect(getByTestId('preact-observer')).toBeTruthy();
    });
    it('should maintain component lifecycle methods with observer', () => {
        const mockComponentDidMount = vi.fn();
        let LifecycleComponent = class LifecycleComponent extends Component {
            componentDidMount() {
                mockComponentDidMount();
            }
            render() {
                return data - testid;
                "lifecycle" > Lifecycle;
                Test < /div>;
            }
        };
        LifecycleComponent = __decorate([
            observer
        ], LifecycleComponent);
        const { getByTestId } = render(/>);
        expect(getByTestId('lifecycle')).toBeTruthy();
        expect(mockComponentDidMount).toHaveBeenCalledOnce();
    });
    it('should handle observer with complex render logic', () => {
        let ComplexComponent = class ComplexComponent extends Component {
            render() {
                const items = [1, 2, 3];
                return (data - testid) = "complex" >
                    { items, : .map(item => key = { item }, data - testid, {} `item-${item}`) } > { item } < /span>;
            }
        };
        ComplexComponent = __decorate([
            observer
        ], ComplexComponent);
    });
});
/div>;
;
const { getByTestId } = render(/>);
expect(getByTestId('complex')).toBeTruthy();
expect(getByTestId('item-1')).toBeTruthy();
expect(getByTestId('item-2')).toBeTruthy();
expect(getByTestId('item-3')).toBeTruthy();
;
it('should handle observer with event handlers', () => {
    const mockHandler = vi.fn();
    let EventComponent = class EventComponent extends Component {
        constructor() {
            super(...arguments);
            this.handleClick = () => {
                mockHandler();
            };
        }
        render() {
            return (data - testid) = "event-button";
            onClick = { this: .handleClick }
                >
                    Click;
            me
                < /button>;
        }
    };
    EventComponent = __decorate([
        observer
    ], EventComponent);
});
const { getByTestId } = render(/>);
const button = getByTestId('event-button');
button.click();
expect(mockHandler).toHaveBeenCalledOnce();
;
it('should work with observer and component state', () => {
    let StatefulComponent = class StatefulComponent extends Component {
        constructor() {
            super(...arguments);
            this.state = { count: 0 };
            this.increment = () => {
                this.setState({ count: this.state.count + 1 });
            };
        }
        render() {
            return (data - testid) = "stateful" >
                data - testid;
            "count" > { this: .state.count } < /span>
                < button;
            data - testid;
            "increment";
            onClick = { this: .increment } >
                Increment
                < /button>
                < /div>;
        }
    };
    StatefulComponent = __decorate([
        observer
    ], StatefulComponent);
});
const { getByTestId } = render(/>);
expect(getByTestId('count').textContent).toBe('0');
getByTestId('increment').click();
expect(getByTestId('count').textContent).toBe('1');
;
it('should handle observer with error boundaries gracefully', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { });
    let ErrorComponent = class ErrorComponent extends Component {
        render() {
            throw new Error('Test error');
        }
    };
    ErrorComponent = __decorate([
        observer
    ], ErrorComponent);
    expect(() => {
        render(/>);
    }).toThrow('Test error');
    consoleSpy.mockRestore();
});
;
