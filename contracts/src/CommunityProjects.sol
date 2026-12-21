// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

contract CommunityProjects {
    struct Project {
        uint256 id;
        address payable creator;
        uint256 closes;
        uint256 goal;
        uint256 raised;
        uint256 supporters;
        string title;
        string description;
    }
    struct Entry { Project project; uint256 given; }
    uint256 public count;
    mapping(uint256 => Project) private projects;
    mapping(uint256 => mapping(address => uint256)) public gifts;
    mapping(address => uint256[]) private backed;
    mapping(address => uint256[]) private created;
    event Published(uint256 indexed id, address indexed creator);
    event Sponsored(uint256 indexed id, address indexed sponsor, uint256 amount);

    function publish(string calldata title, string calldata description, uint256 goal, uint8 daysOpen) external {
        require(bytes(title).length > 0 && bytes(title).length <= 96, "Title");
        require(bytes(description).length > 0 && bytes(description).length <= 600, "Description");
        require(goal > 0 && daysOpen > 0 && daysOpen <= 90, "Goal or duration");
        uint256 id = ++count;
        projects[id] = Project(id, payable(msg.sender), block.timestamp + uint256(daysOpen) * 1 days,
            goal, 0, 0, title, description);
        created[msg.sender].push(id);
        emit Published(id, msg.sender);
    }

    function sponsor(uint256 id) external payable {
        Project storage p = projects[id];
        require(block.timestamp < p.closes && msg.value > 0, "Closed or empty");
        require(msg.sender != p.creator, "Own project");
        if (gifts[id][msg.sender] == 0) {
            backed[msg.sender].push(id);
            p.supporters++;
        }
        gifts[id][msg.sender] += msg.value;
        p.raised += msg.value;
        emit Sponsored(id, msg.sender, msg.value);
        (bool sent,) = p.creator.call{value: msg.value}("");
        require(sent, "Payment failed");
    }

    // Newest first. Cursor counts remaining entries so new posts don't shift later pages.
    function browse(address viewer, uint8 filter, uint256 cursor) external view returns (Entry[] memory items, uint256 next) {
        uint256 size = filter == 1 ? backed[viewer].length : filter == 2 ? created[viewer].length : count;
        if (cursor == 0 || cursor > size) cursor = size;
        uint256 length = cursor > 8 ? 8 : cursor;
        items = new Entry[](length);
        for (uint256 i; i < length; i++) {
            uint256 pos = cursor - i;
            uint256 id = filter == 1 ? backed[viewer][pos - 1] : filter == 2 ? created[viewer][pos - 1] : pos;
            items[i] = Entry(projects[id], gifts[id][viewer]);
        }
        next = cursor - length;
    }

    function detail(uint256 id, address viewer) external view returns (Entry memory) {
        require(id > 0 && id <= count, "Unknown project");
        return Entry(projects[id], gifts[id][viewer]);
    }
}
