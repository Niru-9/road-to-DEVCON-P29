// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;
import "./CommunityProjects.sol";

contract ProjectUpdates {
    CommunityProjects private constant directory = CommunityProjects(0x0d79f3172c5c796e3451d5F5Ce5BA2B2E4f2473d);
    struct Text { string title; string description; }
    mapping(uint256 => Text) private edits;
    event Updated(uint256 indexed id, address indexed creator);

    function update(uint256 id, string calldata title, string calldata description) external {
        CommunityProjects.Entry memory entry = directory.detail(id, msg.sender);
        require(entry.project.creator == msg.sender, "Creator only");
        require(bytes(title).length > 0 && bytes(title).length <= 96, "Title");
        require(bytes(description).length > 0 && bytes(description).length <= 600, "Description");
        edits[id] = Text(title, description);
        emit Updated(id, msg.sender);
    }

    function read(uint256[] calldata ids) external view returns (Text[] memory items) {
        items = new Text[](ids.length);
        for (uint256 i; i < ids.length; ++i) items[i] = edits[ids[i]];
    }
}
