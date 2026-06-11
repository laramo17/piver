def test_create_event(client):
    res = client.post("/events", json={"user_id": "u1", "type": "order_placed"})
    assert res.status_code == 201
    data = res.json()
    assert data["user_id"] == "u1"
    assert data["type"] == "order_placed"
    assert data["payload"] is None


def test_create_event_with_payload(client):
    res = client.post("/events", json={"user_id": "u1", "type": "payment_confirmed", "payload": {"amount": 24.90, "currency": "EUR"}})
    assert res.status_code == 201
    assert res.json()["payload"] == {"amount": 24.90, "currency": "EUR"}


def test_create_event_invalid_type(client):
    res = client.post("/events", json={"user_id": "u1", "type": "login"})
    assert res.status_code == 422


def test_create_event_missing_user_id(client):
    res = client.post("/events", json={"type": "delivered"})
    assert res.status_code == 422


def test_create_event_empty_user_id(client):
    res = client.post("/events", json={"user_id": "", "type": "delivered"})
    assert res.status_code == 422


def test_list_events_empty(client):
    res = client.get("/events")
    assert res.status_code == 200
    assert res.json() == {"total": 0, "limit": 100, "offset": 0, "items": []}


def test_list_events_filter_by_user(client):
    client.post("/events", json={"user_id": "alice", "type": "order_placed"})
    client.post("/events", json={"user_id": "bob", "type": "order_placed"})
    res = client.get("/events?user_id=alice")
    data = res.json()
    assert data["total"] == 1
    assert data["items"][0]["user_id"] == "alice"


def test_list_events_filter_by_type(client):
    client.post("/events", json={"user_id": "u1", "type": "order_placed"})
    client.post("/events", json={"user_id": "u1", "type": "delivered"})
    res = client.get("/events?type=delivered")
    data = res.json()
    assert data["total"] == 1
    assert data["items"][0]["type"] == "delivered"


def test_list_events_filter_by_date(client):
    client.post("/events", json={"user_id": "u1", "type": "order_placed"})
    res = client.get("/events?created_after=2000-01-01T00:00:00Z&created_before=2099-01-01T00:00:00Z")
    assert res.json()["total"] == 1


def test_list_events_date_filter_excludes(client):
    client.post("/events", json={"user_id": "u1", "type": "order_placed"})
    res = client.get("/events?created_before=2000-01-01T00:00:00Z")
    assert res.json()["total"] == 0


def test_list_events_pagination(client):
    for i in range(5):
        client.post("/events", json={"user_id": "u1", "type": "pickup"})
    res = client.get("/events?limit=2&offset=0")
    assert len(res.json()["items"]) == 2
    assert res.json()["total"] == 5
