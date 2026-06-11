def test_create_event(client):
    res = client.post("/events", json={"user_id": "u1", "type": "login"})
    assert res.status_code == 201
    data = res.json()
    assert data["user_id"] == "u1"
    assert data["type"] == "login"
    assert data["payload"] is None


def test_create_event_with_payload(client):
    res = client.post("/events", json={"user_id": "u1", "type": "transaction", "payload": {"amount": 50}})
    assert res.status_code == 201
    assert res.json()["payload"] == {"amount": 50}


def test_create_event_invalid_type(client):
    res = client.post("/events", json={"user_id": "u1", "type": "unknown"})
    assert res.status_code == 422


def test_create_event_missing_user_id(client):
    res = client.post("/events", json={"type": "login"})
    assert res.status_code == 422


def test_list_events_empty(client):
    res = client.get("/events")
    assert res.status_code == 200
    assert res.json() == {"total": 0, "limit": 100, "offset": 0, "items": []}


def test_list_events_filter_by_user(client):
    client.post("/events", json={"user_id": "alice", "type": "login"})
    client.post("/events", json={"user_id": "bob", "type": "login"})
    res = client.get("/events?user_id=alice")
    data = res.json()
    assert data["total"] == 1
    assert data["items"][0]["user_id"] == "alice"


def test_list_events_filter_by_type(client):
    client.post("/events", json={"user_id": "u1", "type": "login"})
    client.post("/events", json={"user_id": "u1", "type": "transaction"})
    res = client.get("/events?type=transaction")
    data = res.json()
    assert data["total"] == 1
    assert data["items"][0]["type"] == "transaction"


def test_list_events_pagination(client):
    for i in range(5):
        client.post("/events", json={"user_id": "u1", "type": "login"})
    res = client.get("/events?limit=2&offset=0")
    assert len(res.json()["items"]) == 2
    assert res.json()["total"] == 5
